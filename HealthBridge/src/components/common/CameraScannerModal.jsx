import { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

const SUPPORTED_FORMATS = [
    Html5QrcodeSupportedFormats.EAN_13,
    Html5QrcodeSupportedFormats.EAN_8,
    Html5QrcodeSupportedFormats.UPC_A,
    Html5QrcodeSupportedFormats.UPC_E,
    Html5QrcodeSupportedFormats.CODE_128,
    Html5QrcodeSupportedFormats.CODE_39,
    Html5QrcodeSupportedFormats.DATA_MATRIX,
    Html5QrcodeSupportedFormats.QR_CODE,
];

const hasSecureCameraSupport = () =>
    typeof window !== 'undefined' &&
    Boolean(window.isSecureContext && navigator.mediaDevices?.getUserMedia);

const CameraScannerInner = ({ onClose, onScan, title, keepOpenOnScan }) => {
    const regionId = useId().replace(/:/g, '_');
    const scannerRef = useRef(null);
    const onScanRef = useRef(onScan);
    const onCloseRef = useRef(onClose);
    const lastScanRef = useRef({ text: '', time: 0 });

    const [cameraError, setCameraError] = useState(() =>
        hasSecureCameraSupport()
            ? ''
            : 'Camera access requires HTTPS (or localhost). Once this site is hosted over HTTPS, mobile camera scanning works automatically.'
    );
    const [lastScanned, setLastScanned] = useState('');

    useEffect(() => {
        onScanRef.current = onScan;
        onCloseRef.current = onClose;
    }, [onScan, onClose]);

    useEffect(() => {
        if (!hasSecureCameraSupport()) return undefined;

        let cancelled = false;

        const startScanner = async () => {
            try {
                const scanner = new Html5Qrcode(regionId, {
                    formatsToSupport: SUPPORTED_FORMATS,
                    verbose: false,
                });
                scannerRef.current = scanner;

                await scanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 12,
                        qrbox: { width: 260, height: 160 },
                        aspectRatio: 1.5,
                    },
                    (decodedText) => {
                        const now = Date.now();
                        if (
                            decodedText === lastScanRef.current.text &&
                            now - lastScanRef.current.time < 1400
                        ) {
                            return;
                        }
                        lastScanRef.current = { text: decodedText, time: now };
                        setLastScanned(decodedText);
                        onScanRef.current?.(decodedText);

                        if (!keepOpenOnScan) {
                            onCloseRef.current?.();
                        }
                    },
                    () => {}
                );
            } catch (err) {
                if (!cancelled) {
                    setCameraError(
                        err?.message || 'Unable to access camera. Please check browser camera permissions.'
                    );
                }
            }
        };

        startScanner();

        return () => {
            cancelled = true;
            const instance = scannerRef.current;
            scannerRef.current = null;
            if (instance) {
                const stopPromise = instance.isScanning ? instance.stop() : Promise.resolve();
                stopPromise
                    .catch(() => {})
                    .finally(() => {
                        try {
                            instance.clear();
                        } catch {
                            // ignore cleanup errors when element already unmounted
                        }
                    });
            }
        };
    }, [regionId, keepOpenOnScan]);

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', zIndex: 1090 }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow-lg">
                    <div className="modal-header">
                        <h6 className="modal-title fw-bold">
                            <i className="bi bi-camera-video text-success me-2"></i>
                            {title}
                        </h6>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        {cameraError ? (
                            <div className="alert alert-warning mb-0 small">
                                <i className="bi bi-shield-exclamation me-2"></i>
                                {cameraError}
                            </div>
                        ) : (
                            <>
                                <div
                                    id={regionId}
                                    className="rounded-3 overflow-hidden bg-dark"
                                    style={{ minHeight: '240px' }}
                                />
                                <div className="d-flex justify-content-between align-items-center mt-2 small text-muted">
                                    <span>Point back camera at 1D barcode or 2D GS1 DataMatrix</span>
                                    {keepOpenOnScan && (
                                        <span className="badge bg-success bg-opacity-10 text-success">
                                            Continuous Mode
                                        </span>
                                    )}
                                </div>
                                {lastScanned && (
                                    <div className="alert alert-success py-2 px-3 mt-2 mb-0 small font-mono">
                                        Scanned: {lastScanned}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose}>
                            {keepOpenOnScan ? 'Done Scanning' : 'Cancel'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CameraScannerModal = ({
    show,
    onClose,
    onScan,
    title = 'Scan Medicine Barcode',
    keepOpenOnScan = false,
}) => {
    if (!show) return null;
    return (
        <CameraScannerInner
            onClose={onClose}
            onScan={onScan}
            title={title}
            keepOpenOnScan={keepOpenOnScan}
        />
    );
};

export default CameraScannerModal;
