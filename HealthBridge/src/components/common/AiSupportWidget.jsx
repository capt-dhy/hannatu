import { useEffect, useRef, useState } from 'react';
import { aiService } from '../../services/aiService';

const quickPrompts = {
    customer: [
        { label: 'Check stock', message: 'How can I check whether a medicine is in stock?' },
        { label: 'Prescription info', message: 'Which medicines require a prescription, and how do I submit one?' },
    ],
    staff: [
        { label: 'Expiring soon', message: 'Summarize medicines and batches expiring soon.' },
        { label: 'Low stock', message: 'Which medicines currently have low stock?' },
        { label: 'Sales summary', message: 'Summarize recent sales and payment methods.' },
    ],
};

const configurationFallback = 'AI support is unavailable because the pharmacy has not configured GEMINI_API_KEY yet. Please contact an administrator.';

const renderInline = (text) => {
    const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={idx} className="fw-semibold text-dark">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
                <code
                    key={idx}
                    className="font-mono px-1 rounded bg-white border text-success"
                    style={{ fontSize: '0.8em' }}
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return <span key={idx}>{part}</span>;
    });
};

const renderFormattedMessage = (text) => {
    const lines = String(text || '').split(/\r?\n/);
    const blocks = [];
    let currentList = null;

    const flushList = () => {
        if (currentList) {
            blocks.push(currentList);
            currentList = null;
        }
    };

    lines.forEach((rawLine, lineIdx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
            flushList();
            return;
        }

        const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
        if (headingMatch) {
            flushList();
            blocks.push(
                <div key={`h-${lineIdx}`} className="fw-bold text-dark mt-2 mb-1">
                    {renderInline(headingMatch[1])}
                </div>
            );
            return;
        }

        const bulletMatch = rawLine.match(/^(\s*)[*-]\s+(.+)$/);
        if (bulletMatch) {
            const isNested = bulletMatch[1].length >= 2;
            if (!currentList) {
                currentList = { type: 'ul', key: `ul-${lineIdx}`, items: [] };
            }
            currentList.items.push({ text: bulletMatch[2], nested: isNested, key: lineIdx });
            return;
        }

        const numberedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
        if (numberedMatch) {
            if (!currentList || currentList.type !== 'ol') {
                flushList();
                currentList = { type: 'ol', key: `ol-${lineIdx}`, items: [] };
            }
            currentList.items.push({ text: numberedMatch[1], nested: false, key: lineIdx });
            return;
        }

        flushList();
        blocks.push(
            <p key={`p-${lineIdx}`} className="mb-1" style={{ lineHeight: 1.5 }}>
                {renderInline(trimmed)}
            </p>
        );
    });

    flushList();

    return blocks.map((block) => {
        if (block.type === 'ul' || block.type === 'ol') {
            const Tag = block.type;
            return (
                <Tag key={block.key} className="ps-3 mb-2 vstack gap-1" style={{ lineHeight: 1.45 }}>
                    {block.items.map((item) => (
                        <li key={item.key} className={item.nested ? 'ms-3 text-muted' : ''}>
                            {renderInline(item.text)}
                        </li>
                    ))}
                </Tag>
            );
        }
        return block;
    });
};

const AiSupportWidget = ({ mode = 'customer' }) => {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages, sending, open]);

    const send = async (text = message) => {
        const prompt = text.trim();
        if (!prompt || sending) return;
        setMessages((current) => [...current, { role: 'user', text: prompt }]);
        setMessage('');
        setError('');
        setSending(true);
        try {
            const response = await aiService.sendMessage(prompt, mode);
            const reply = response.reply || response.response || response.message || response.data?.reply;
            if (!reply) throw new Error('The AI service returned an empty response.');
            setMessages((current) => [...current, { role: 'assistant', text: reply }]);
        } catch (sendError) {
            const backendMessage = sendError.response?.data?.message || sendError.message || '';
            const notConfigured = sendError.response?.status === 503
                || /GEMINI_API_KEY|not configured|configuration/i.test(backendMessage);
            setError(notConfigured ? configurationFallback : (backendMessage || 'Unable to contact AI support. Please try again.'));
        } finally {
            setSending(false);
        }
    };

    return (
        <>
            <button
                type="button"
                className="btn btn-primary rounded-circle shadow-lg d-inline-flex align-items-center justify-content-center"
                style={{ position: 'fixed', right: 24, bottom: 24, width: 58, height: 58, zIndex: 1080 }}
                onClick={() => setOpen((current) => !current)}
                aria-label={open ? 'Close AI support' : 'Open AI support'}
            >
                <i className={`bi ${open ? 'bi-x-lg' : 'bi-chat-dots-fill'} fs-5`} />
            </button>
            {open && (
                <section
                    className="hb-card d-flex flex-column overflow-hidden shadow-lg"
                    aria-label="AI pharmacy support chat"
                    style={{ position: 'fixed', right: 24, bottom: 94, width: 'min(390px, calc(100vw - 32px))', height: 'min(560px, calc(100vh - 130px))', zIndex: 1080 }}
                >
                    <header className="d-flex align-items-center gap-3 p-3 text-white" style={{ background: 'var(--hb-hero-gradient)' }}>
                        <span className="d-inline-flex rounded-circle align-items-center justify-content-center bg-white bg-opacity-25" style={{ width: 38, height: 38 }}><i className="bi bi-capsule" /></span>
                        <div className="flex-grow-1"><div className="fw-bold">Pharmacy AI Support</div><small className="text-white-50">{mode === 'staff' ? 'Staff assistant' : 'Customer help'}</small></div>
                        <button className="btn btn-sm text-white" type="button" onClick={() => setOpen(false)} aria-label="Close chat"><i className="bi bi-x-lg" /></button>
                    </header>
                    <div ref={scrollRef} className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-3" aria-live="polite">
                        <div className="align-self-start bg-light border rounded-3 p-3 small" style={{ maxWidth: '90%' }}>
                            {mode === 'staff'
                                ? 'I can help summarize live inventory and sales information. I cannot diagnose or prescribe.'
                                : 'Ask about our pharmacy services or medicine availability. I cannot diagnose, recommend treatment, or prescribe.'}
                        </div>
                        {messages.map((entry, index) => (
                            <div
                                key={`${entry.role}-${index}`}
                                className={`rounded-3 p-3 small ${entry.role === 'user' ? 'align-self-end text-white' : 'align-self-start bg-light border text-dark'}`}
                                style={{
                                    maxWidth: '92%',
                                    backgroundColor: entry.role === 'user' ? 'var(--hb-emerald-700)' : undefined,
                                    whiteSpace: entry.role === 'user' ? 'pre-wrap' : 'normal',
                                }}
                            >
                                {entry.role === 'user' ? entry.text : renderFormattedMessage(entry.text)}
                            </div>
                        ))}
                        {sending && <div className="align-self-start text-muted small"><span className="spinner-border spinner-border-sm me-2" />Thinking…</div>}
                        {error && <div className="alert alert-warning small mb-0" role="alert">{error}</div>}
                    </div>
                    {!messages.length && (
                        <div className="d-flex flex-wrap gap-2 px-3 pb-2">
                            {quickPrompts[mode].map((prompt) => <button key={prompt.label} className="btn btn-sm btn-outline-primary rounded-pill" type="button" disabled={sending} onClick={() => send(prompt.message)}>{prompt.label}</button>)}
                        </div>
                    )}
                    <form className="d-flex gap-2 p-3 border-top" onSubmit={(event) => { event.preventDefault(); send(); }}>
                        <input className="form-control" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask a pharmacy question…" aria-label="Message" maxLength="2000" />
                        <button className="btn btn-primary" type="submit" disabled={!message.trim() || sending} aria-label="Send message"><i className="bi bi-send-fill" /></button>
                    </form>
                </section>
            )}
        </>
    );
};

export default AiSupportWidget;
