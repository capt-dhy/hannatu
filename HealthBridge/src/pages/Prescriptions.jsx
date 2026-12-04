import { useState, useEffect } from 'react';
import { prescriptionService } from '../services/orderService';
import { BACKEND_ORIGIN } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Prescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        fetchPrescriptions();
    }, []);

    const fetchPrescriptions = async () => {
        try {
            setLoading(true);
            const data = await prescriptionService.getAll();
            console.log('Prescriptions API response:', data);
            // Handle both array and object responses
            setPrescriptions(Array.isArray(data) ? data : (data.data || []));
        } catch (error) {
            console.error('Error fetching prescriptions:', error);
            setPrescriptions([]); // Ensure it's always an array
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
            if (!validTypes.includes(file.type)) {
                alert('Please upload a PDF or image file (JPG, PNG)');
                return;
            }
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB');
                return;
            }
            setSelectedFile(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            alert('Please select a file first');
            return;
        }

        try {
            setUploading(true);
            await prescriptionService.upload(selectedFile);
            alert('Prescription uploaded successfully!');
            setSelectedFile(null);
            // Reset file input
            document.getElementById('prescriptionFile').value = '';
            fetchPrescriptions();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to upload prescription');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this prescription?')) return;

        try {
            await prescriptionService.delete(id);
            alert('Prescription deleted successfully');
            fetchPrescriptions();
        } catch (error) {
            alert('Failed to delete prescription');
        }
    };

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
                <div className="text-center">
                    <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading prescriptions...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="prescriptions-page bg-light min-vh-100 py-5">
            <div className="container">
                {/* Header */}
                <div className="mb-4">
                    <h1 className="display-5 fw-bold">
                        <i className="bi bi-file-medical text-primary me-3"></i>
                        My Prescriptions
                    </h1>
                    <p className="text-muted">Upload and manage your medical prescriptions</p>
                </div>

                {/* Upload Section */}
                <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                    <div className="card-body p-4">
                        <h5 className="fw-bold mb-3">
                            <i className="bi bi-cloud-upload me-2"></i>
                            Upload New Prescription
                        </h5>
                        <div className="row align-items-end g-3">
                            <div className="col-md-8">
                                <label className="form-label">Select File (PDF, JPG, PNG - Max 5MB)</label>
                                <input
                                    type="file"
                                    id="prescriptionFile"
                                    className="form-control form-control-lg"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={handleFileSelect}
                                />
                                {selectedFile && (
                                    <small className="text-success mt-2 d-block">
                                        <i className="bi bi-check-circle me-1"></i>
                                        Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                                    </small>
                                )}
                            </div>
                            <div className="col-md-4">
                                <button
                                    onClick={handleUpload}
                                    className="btn btn-primary btn-lg w-100 fw-semibold"
                                    disabled={!selectedFile || uploading}
                                    style={{ borderRadius: '10px' }}
                                >
                                    {uploading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-upload me-2"></i>
                                            Upload
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Prescriptions List */}
                <div className="row g-4">
                    {prescriptions.length === 0 ? (
                        <div className="col-12">
                            <div className="text-center py-5">
                                <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-4"
                                    style={{ width: '120px', height: '120px' }}>
                                    <i className="bi bi-file-medical text-primary" style={{ fontSize: '4rem' }}></i>
                                </div>
                                <h4 className="fw-bold mb-3">No Prescriptions Yet</h4>
                                <p className="text-muted">Upload your first prescription to get started</p>
                            </div>
                        </div>
                    ) : (
                        prescriptions.map((prescription) => (
                            <div key={prescription.id} className="col-md-6 col-lg-4">
                                <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '15px' }}>
                                    <div className="card-body p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div>
                                                <h6 className="fw-bold mb-1">
                                                    <i className="bi bi-file-earmark-medical me-2"></i>
                                                    Prescription #{prescription.id}
                                                </h6>
                                                <small className="text-muted">
                                                    <i className="bi bi-calendar me-1"></i>
                                                    {new Date(prescription.uploaded_at).toLocaleDateString()}
                                                </small>
                                            </div>
                                            <span className={`badge ${getStatusBadge(prescription.status)}`}>
                                                {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                                            </span>
                                        </div>

                                        {prescription.verification_notes && (
                                            <div className="alert alert-info py-2 px-3 mb-3">
                                                <small>
                                                    <i className="bi bi-info-circle me-1"></i>
                                                    {prescription.verification_notes}
                                                </small>
                                            </div>
                                        )}

                                        {prescription.verified_at && (
                                            <p className="text-muted small mb-3">
                                                <i className="bi bi-check-circle me-1"></i>
                                                Verified on {new Date(prescription.verified_at).toLocaleDateString()}
                                            </p>
                                        )}

                                        <div className="d-flex gap-2">
                                            <a
                                                href={`${BACKEND_ORIGIN}/storage/${prescription.file_path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-outline-primary btn-sm flex-grow-1"
                                            >
                                                <i className="bi bi-eye me-1"></i>
                                                View
                                            </a>
                                            {prescription.status === 'pending' && (
                                                <button
                                                    onClick={() => handleDelete(prescription.id)}
                                                    className="btn btn-outline-danger btn-sm"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Prescriptions;
