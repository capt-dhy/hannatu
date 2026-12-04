/**
 * Parse 1D (EAN-13 / UPC / Code 128) or 2D GS1 DataMatrix scanner input.
 *
 * Supports:
 * - Parenthesized GS1: (01)08901234500011(17)270831(10)LOT123
 * - Raw GS1 DataMatrix: 01089012345000111727083110LOT123 (with optional \x1D separator)
 * - Plain 1D barcode / SKU: 8901234500011 or HB-PARA-001
 */
const formatGs1Date = (yymmdd) => {
    if (!/^\d{6}$/.test(yymmdd)) return null;
    const yy = Number(yymmdd.slice(0, 2));
    const mm = Number(yymmdd.slice(2, 4));
    let dd = Number(yymmdd.slice(4, 6));

    if (mm < 1 || mm > 12) return null;
    const year = 2000 + yy;

    // GS1 allows DD=00 to represent the last day of the month
    if (dd === 0) {
        dd = new Date(year, mm, 0).getDate();
    }

    const paddedMonth = String(mm).padStart(2, '0');
    const paddedDay = String(dd).padStart(2, '0');
    return `${year}-${paddedMonth}-${paddedDay}`;
};

export const parseBarcodeInput = (rawInput) => {
    const cleaned = String(rawInput || '').trim();
    if (!cleaned) {
        return { raw: '', codes: [], batchNumber: null, expiryDate: null, isGs1: false };
    }

    // Strip Symbology Identifier prefix if scanner emits ]d2 or ]C1
    const normalized = cleaned.replace(/^\](d2|C1|e0|Q3)/i, '');

    let gtin = null;
    let expiryDate = null;
    let batchNumber = null;
    let isGs1 = false;

    // 1) Parenthesized GS1 format: (01)...(17)...(10)...
    if (/\(\d{2,4}\)/.test(normalized)) {
        const gtinMatch = normalized.match(/\(01\)(\d{14})/);
        const expMatch = normalized.match(/\(17\)(\d{6})/);
        const batchMatch = normalized.match(/\(10\)([^(]+)/);

        if (gtinMatch) {
            gtin = gtinMatch[1];
            isGs1 = true;
        }
        if (expMatch) {
            expiryDate = formatGs1Date(expMatch[1]);
        }
        if (batchMatch) {
            batchNumber = batchMatch[1].trim();
        }
    } else if (/^01\d{14}/.test(normalized)) {
        // 2) Raw GS1 FNC1 / unparenthesized format
        isGs1 = true;
        let idx = 0;

        while (idx < normalized.length) {
            if (normalized[idx] === '\u001d') {
                idx += 1;
                continue;
            }

            const ai2 = normalized.slice(idx, idx + 2);

            if (ai2 === '01' && idx + 16 <= normalized.length) {
                gtin = normalized.slice(idx + 2, idx + 16);
                idx += 16;
            } else if (ai2 === '17' && idx + 8 <= normalized.length) {
                expiryDate = formatGs1Date(normalized.slice(idx + 2, idx + 8));
                idx += 8;
            } else if (ai2 === '11' && idx + 8 <= normalized.length) {
                idx += 8; // Production date (skip)
            } else if (ai2 === '10') {
                const rest = normalized.slice(idx + 2);
                const gsPos = rest.indexOf('\u001d');
                if (gsPos !== -1) {
                    batchNumber = rest.slice(0, gsPos).trim();
                    idx += 2 + gsPos + 1;
                } else {
                    // If no group separator, check if another fixed AI follows (e.g. 21 or 17)
                    const nextAi = rest.search(/(17\d{6}|21[A-Za-z0-9]+)/);
                    if (nextAi > 0 && rest.includes('\u001d')) {
                        batchNumber = rest.slice(0, nextAi).trim();
                        idx += 2 + nextAi;
                    } else {
                        batchNumber = rest.trim();
                        break;
                    }
                }
            } else if (ai2 === '21') {
                const rest = normalized.slice(idx + 2);
                const gsPos = rest.indexOf('\u001d');
                if (gsPos !== -1) {
                    idx += 2 + gsPos + 1;
                } else {
                    break;
                }
            } else {
                break;
            }
        }
    }

    const candidates = new Set();
    if (gtin) {
        candidates.add(gtin);
        const trimmedLeadingZero = gtin.replace(/^0+/, '');
        if (trimmedLeadingZero) candidates.add(trimmedLeadingZero);
        if (gtin.startsWith('0') && gtin.length === 14) {
            candidates.add(gtin.slice(1)); // EAN-13 equivalent
        }
    } else {
        candidates.add(normalized);
        const noZero = normalized.replace(/^0+/, '');
        if (noZero) candidates.add(noZero);
    }

    return {
        raw: normalized,
        codes: Array.from(candidates),
        gtin,
        batchNumber: batchNumber || null,
        expiryDate: expiryDate || null,
        isGs1,
    };
};

/**
 * Find a matching medicine in a list by scanned barcode candidates or SKU.
 */
export const matchMedicineByScan = (medicines, parsed) => {
    if (!Array.isArray(medicines) || !parsed?.codes?.length) return null;
    const lowerCodes = parsed.codes.map((c) => c.toLowerCase());

    return (
        medicines.find((med) => {
            const medBarcode = med.barcode ? String(med.barcode).trim().toLowerCase() : '';
            const medSku = med.sku ? String(med.sku).trim().toLowerCase() : '';
            const medBarcodeTrimZero = medBarcode.replace(/^0+/, '');

            return (
                (medBarcode && (lowerCodes.includes(medBarcode) || lowerCodes.includes(medBarcodeTrimZero))) ||
                (medSku && lowerCodes.includes(medSku))
            );
        }) || null
    );
};
