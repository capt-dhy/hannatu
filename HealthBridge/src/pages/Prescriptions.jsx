import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { prescriptionService } from '../services/orderService';
import { BACKEND_ORIGIN } from '../services/api';

const statusStyles = {
    pending: 'bg-warning-subtle text-warning-emphasis',
    verified: 'bg-success-subtle text-success',
    rejected: 'bg-danger-subtle text-danger',
};

const formatDate = (value) => {
    if (!value) return 'Date unavailable';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? 'Date unavailable'
        : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const Prescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const fileInputRef = useRef(null);

    const fetchPrescriptions = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await prescriptionService.getAll();
            setPrescriptions(Array.isArray(data) ? data : (data.data || []));
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'We could not load your prescriptions. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPrescriptions();
    }, [fetchPrescriptions]);

    const handleFileSelect = (event) => {
        const file = event.target.files?.[0];
        setError('');
        setNotice('');
        if (!file) {
            setSelectedFile(null);
            return;
        }

        const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!validTypes.includes(file.type)) {
            setSelectedFile(null);
            setError('Choose a PDF, JPG, or PNG file.');
            event.target.value = '';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setSelectedFile(null);
            setError('The selected file is larger than 5 MB. Choose a smaller file.');
            event.target.value = '';
            return;
        }
        setSelectedFile(file);
    };

    const handleUpload = async (event) => {
        event.preventDefault();
        if (!selectedFile || uploading) return;

        setUploading(true);
        setError('');
        setNotice('');
        try {
            await prescriptionService.upload(selectedFile);
            setNotice('Your prescription was uploaded and is now waiting for pharmacist review.');
            setSelectedFile(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
            await fetchPrescriptions();
        } catch (uploadError) {
            setError(uploadError.response?.data?.message || 'We could not upload the prescription. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this pending prescription?')) return;
        setError('');
        setNotice('');
        try {
            await prescriptionService.delete(id);
            setNotice('The pending prescription was deleted.');
            await fetchPrescriptions();
        } catch (deleteError) {
            setError(deleteError.response?.data?.message || 'We could not delete this prescription. Please try again.');
        }
    };

    const pendingCount = prescriptions.filter((prescription) => prescription.status === 'pending').length;
    const verifiedCount = prescriptions.filter((prescription) => prescription.status === 'verified').length;

    if (loading) {
        return (
            <div className="container py-5">
                <div className="hb-card d-flex align-items-center justify-content-center gap-3 py-5 text-muted">
                    <span className="spinner-border spinner-border-sm text-primary" role="status" />
                    Loading your prescriptions…
                </div>
            </div>
        );
    }

    return (
        <div className="py-4 py-lg-5">
            <div className="container">
                <section
                    className="rounded-4 p-4 p-lg-5 mb-4 text-white overflow-hidden"
                    style={{ background: 'var(--hb-hero-gradient)' }}
                >
                    <div className="row align-items-center g-4">
                        <div className="col-lg-8">
                            <span className="badge rounded-pill bg-white bg-opacity-25 text-white mb-3">
                                <i className="bi bi-shield-check me-2" />
                                Secure prescription centre
                            </span>
                            <h1 className="display-6 fw-bold mb-2">My Prescriptions</h1>
                            <p className="mb-0 text-white-50">
                                Upload a prescription and follow its review status from your account.
                            </p>
                        </div>
                        <div className="col-lg-4">
                            <div className="row g-2">
                                <div className="col-6">
                                    <div className="rounded-3 bg-white bg-opacity-10 p-3 h-100">
                                        <div className="small text-white-50">Waiting for review</div>
                                        <div className="font-mono fs-3 fw-bold">{pendingCount}</div>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="rounded-3 bg-white bg-opacity-10 p-3 h-100">
                                        <div className="small text-white-50">Verified</div>
                                        <div className="font-mono fs-3 fw-bold">{verifiedCount}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {error && <div className="alert alert-danger d-flex align-items-start gap-2" role="alert"><i className="bi bi-exclamation-circle mt-1" /><span>{error}</span></div>}
                {notice && <div className="alert alert-success d-flex align-items-start gap-2" role="status"><i className="bi bi-check-circle mt-1" /><span>{notice}</span></div>}

                <section className="hb-card p-4 p-lg-5 mb-4">
                    <div className="row align-items-center g-4">
                        <div className="col-lg-5">
                            <div className="d-flex align-items-center gap-3 mb-3">
                                <span className="d-inline-flex align-items-center justify-content-center rounded-3 bg-success-subtle text-success" style={{ width: 48, height: 48 }}>
                                    <i className="bi bi-cloud-arrow-up fs-4" />
                                </span>
                                <div>
                                    <h2 className="h5 fw-bold mb-1">Upload a prescription</h2>
                                    <p className="text-muted small mb-0">PDF, JPG, or PNG · Maximum file size 5 MB</p>
                                </div>
                            </div>
                            <p className="text-muted small mb-0">
                                Our pharmacy team will review your document. You can remove a prescription while it is still pending.
                            </p>
                        </div>
                        <div className="col-lg-7">
                            <form onSubmit={handleUpload}>
                                <label className="form-label fw-semibold small" htmlFor="prescription-file">
                                    Select file
                                </label>
                                <div className="d-flex flex-column flex-sm-row gap-2">
                                    <input
                                        ref={fileInputRef}
                                        id="prescription-file"
                                        type="file"
                                        className="form-control"
                                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                                        onChange={handleFileSelect}
                                        aria-describedby="prescription-file-help"
                                    />
                                    <button type="submit" className="btn btn-primary px-4 text-nowrap" disabled={!selectedFile || uploading}>
                                        {uploading ? (
                                            <><span className="spinner-border spinner-border-sm me-2" role="status" />Uploading…</>
                                        ) : (
                                            <><i className="bi bi-upload me-2" />Upload file</>
                                        )}
                                    </button>
                                </div>
                                <div id="prescription-file-help" className="small mt-2">
                                    {selectedFile ? (
                                        <span className="text-success"><i className="bi bi-paperclip me-1" />{selectedFile.name} · {(selectedFile.size / 1024).toFixed(0)} KB</span>
                                    ) : (
                                        <span className="text-muted">Choose a clear, readable image or PDF of your prescription.</span>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </section>

                <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
                    <div>
                        <h2 className="h4 fw-bold mb-1">Your documents</h2>
                        <p className="text-muted small mb-0">{prescriptions.length} {prescriptions.length === 1 ? 'prescription' : 'prescriptions'} on your account</p>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary" type="button" onClick={fetchPrescriptions}>
                        <i className="bi bi-arrow-clockwise me-1" />Refresh
                    </button>
                </div>

                {prescriptions.length === 0 ? (
                    <div className="hb-card text-center p-5">
                        <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success-subtle text-success mb-3" style={{ width: 72, height: 72 }}>
                            <i className="bi bi-file-earmark-medical fs-2" />
                        </span>
                        <h3 className="h5 fw-bold">No prescriptions uploaded yet</h3>
                        <p className="text-muted mb-4">When you upload a prescription, its review status will appear here.</p>
                        <Link to="/medicines" className="btn btn-outline-primary">
                            <i className="bi bi-capsule me-2" />Browse medicines
                        </Link>
                    </div>
                ) : (
                    <div className="row g-3">
                        {prescriptions.map((prescription) => {
                            const status = prescription.status || 'pending';
                            return (
                                <div key={prescription.id} className="col-md-6 col-xl-4">
                                    <article className="hb-card h-100 p-4 d-flex flex-column">
                                        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                                            <span className="d-inline-flex align-items-center justify-content-center rounded-3 bg-success-subtle text-success" style={{ width: 44, height: 44 }}>
                                                <i className="bi bi-file-earmark-medical fs-5" />
                                            </span>
                                            <span className={`badge rounded-pill text-capitalize ${statusStyles[status] || 'bg-secondary-subtle text-secondary'}`}>
                                                <i className={`bi ${status === 'verified' ? 'bi-check-circle' : status === 'rejected' ? 'bi-x-circle' : 'bi-hourglass-split'} me-1`} />
                                                {status}
                                            </span>
                                        </div>

                                        <h3 className="h6 fw-bold mb-1">Prescription <span className="font-mono text-muted">#{prescription.id}</span></h3>
                                        <p className="small text-muted mb-3">
                                            <i className="bi bi-calendar3 me-2" />
                                            Uploaded {formatDate(prescription.uploaded_at)}
                                        </p>

                                        {prescription.verification_notes && (
                                            <div className={`rounded-3 p-3 small mb-3 ${status === 'rejected' ? 'bg-danger-subtle text-danger-emphasis' : 'bg-light text-secondary'}`}>
                                                <div className="fw-semibold mb-1"><i className="bi bi-chat-left-text me-2" />Pharmacy note</div>
                                                {prescription.verification_notes}
                                            </div>
                                        )}

                                        {prescription.verified_at && (
                                            <p className="small text-muted mb-3">
                                                <i className="bi bi-check2-circle me-2 text-success" />
                                                Reviewed {formatDate(prescription.verified_at)}
                                            </p>
                                        )}

                                        <div className="d-flex gap-2 mt-auto pt-2">
                                            <a
                                                href={`${BACKEND_ORIGIN}/storage/${prescription.file_path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-outline-primary btn-sm flex-grow-1"
                                            >
                                                <i className="bi bi-eye me-2" />View document
                                            </a>
                                            {status === 'pending' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(prescription.id)}
                                                    className="btn btn-outline-danger btn-sm"
                                                    aria-label={`Delete prescription ${prescription.id}`}
                                                    title="Delete pending prescription"
                                                >
                                                    <i className="bi bi-trash3" />
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Prescriptions;
