import { useEffect, useState } from 'react';

const DebugAPI = () => {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const testAPI = async () => {
            try {
                console.log('Testing API connection...');
                const response = await fetch('http://localhost:8000/api/medicines');
                console.log('Response status:', response.status);
                const json = await response.json();
                console.log('Response data:', json);
                setData(json);
            } catch (err) {
                console.error('Error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        testAPI();
    }, []);

    return (
        <div className="container mt-5">
            <div className="card">
                <div className="card-body">
                    <h2>API Debug Test</h2>
                    {loading && <p>Loading...</p>}
                    {error && <div className="alert alert-danger">Error: {error}</div>}
                    {data && (
                        <div>
                            <div className="alert alert-success">
                                ✅ API Connected! Found {data.data?.length || 0} medicines
                            </div>
                            <pre className="bg-light p-3 rounded">
                                {JSON.stringify(data, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DebugAPI;
