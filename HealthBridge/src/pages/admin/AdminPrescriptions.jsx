import { useState, useEffect } from 'react';
import { prescriptionService } from '../../services/orderService';
import { BACKEND_ORIGIN } from '../../services/api';

const AdminPrescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [selectedPrescription, setSelectedPrescription] = useState(null);
    const [verificationNotes, setVerificationNotes] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchPrescriptions();
    }, []);

    const fetchPrescriptions = async () => {
        try {
            setLoading(true);
            const data = await prescriptionService.getAll();
            const prescriptionList = Array.isArray(data) ? data : (data.data || []);
            setPrescriptions(prescriptionList);
        } catch (error) {
            console.error('Error fetching prescriptions:', error);
            setPrescriptions([]);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (id, status) => {
        if (!verificationNotes && status === 'rejected') {
            alert('Please provide rejection notes');
            return;
        }

        try {
            setProcessing(true);
            await prescriptionService.verify(id, status, verificationNotes);
            alert(`Prescription ${status} successfully!`);
            setSelectedPrescription(null);
            setVerificationNotes('');
            fetchPrescriptions();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to verify prescription');
        } finally {
            setProcessing(false);
        }
    };

    const filteredPrescriptions = filter === 'all'
        ? prescriptions
        : prescriptions.filter(p => p.status === filter);

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-warning text-dark',
            verified: 'bg-success',
            rejected: 'bg-danger',
        };
        return badges[status] || 'bg-secondary';
    };

    if (loading) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-prescriptions">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">Prescription Verification</h3>
                <p className="text-muted small mb-0">
                    Review patient prescription uploads before authorizing restricted medicine orders.
                </p>
            </div>

            {/* Filters */}
            <div className="hb-card p-3 mb-4">
                <div className="btn-group" role="group">
                        <button
                            className={`btn ${filter === 'pending' ? 'btn-warning' : 'btn-outline-warning'}`}
                            onClick={() => setFilter('pending')}
                        >
                            Pending ({prescriptions.filter(p => p.status === 'pending').length})
                        </button>
                        <button
                            className={`btn ${filter === 'verified' ? 'btn-success' : 'btn-outline-success'}`}
                            onClick={() => setFilter('verified')}
                        >
                            Verified
                        </button>
                        <button
                            className={`btn ${filter === 'rejected' ? 'btn-danger' : 'btn-outline-danger'}`}
                            onClick={() => setFilter('rejected')}
                        >
                            Rejected
                        </button>
                        <button
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                    </div>
            </div>

            {/* Prescriptions List */}
            <div className="row g-4">
                {filteredPrescriptions.length === 0 ? (
                    <div className="col-12">
                        <div className="text-center py-5">
                            <i className="bi bi-file-medical text-muted" style={{ fontSize: '4rem' }}></i>
                            <h4 className="fw-bold mt-3">No {filter} Prescriptions</h4>
                        </div>
                    </div>
                ) : (
                    filteredPrescriptions.map((prescription) => (
                        <div key={prescription.id} className="col-md-6 col-lg-4">
                            <div className="hb-card h-100">
                                <div className="p-4">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <h6 className="fw-bold mb-1">Prescription #{prescription.id}</h6>
                                            <small className="text-muted">
                                                {prescription.user?.name || 'Unknown User'}
                                            </small>
                                        </div>
                                        <span className={`badge ${getStatusBadge(prescription.status)}`}>
                                            {prescription.status}
                                        </span>
                                    </div>

                                    <p className="text-muted small mb-3">
                                        <i className="bi bi-calendar me-1"></i>
                                        Uploaded: {new Date(prescription.uploaded_at).toLocaleDateString()}
                                    </p>

                                    {prescription.verification_notes && (
                                        <div className="alert alert-info py-2 px-3 mb-3">
                                            <small>{prescription.verification_notes}</small>
                                        </div>
                                    )}

                                    <div className="d-grid gap-2">
                                        <a
                                            href={`${BACKEND_ORIGIN}/storage/${prescription.file_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-outline-primary btn-sm"
                                        >
                                            <i className="bi bi-eye me-1"></i>
                                            View File
                                        </a>

                                        {prescription.status === 'pending' && (
                                            <button
                                                onClick={() => setSelectedPrescription(prescription)}
                                                className="btn btn-primary btn-sm"
                                            >
                                                <i className="bi bi-check-circle me-1"></i>
                                                Verify
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Verification Modal */}
            {selectedPrescription && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '15px' }}>
                            <div className="modal-header border-0">
                                <h5 className="modal-title fw-bold">Verify Prescription #{selectedPrescription.id}</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => {
                                        setSelectedPrescription(null);
                                        setVerificationNotes('');
                                    }}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Verification Notes</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        value={verificationNotes}
                                        onChange={(e) => setVerificationNotes(e.target.value)}
                                        placeholder="Add notes about this prescription..."
                                    />
                                </div>

                                <div className="alert alert-info">
                                    <small>
                                        <i className="bi bi-info-circle me-2"></i>
                                        View the prescription file before verifying. Notes are required for rejection.
                                    </small>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button
                                    onClick={() => handleVerify(selectedPrescription.id, 'rejected')}
                                    className="btn btn-danger"
                                    disabled={processing}
                                >
                                    <i className="bi bi-x-circle me-2"></i>
                                    Reject
                                </button>
                                <button
                                    onClick={() => handleVerify(selectedPrescription.id, 'verified')}
                                    className="btn btn-success"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-check-circle me-2"></i>
                                            Approve
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPrescriptions;
