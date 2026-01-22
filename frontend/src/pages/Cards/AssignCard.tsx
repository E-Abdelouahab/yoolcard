import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import CardService from '../../services/cardService';
import './AssignCard.css';

const AssignCard: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        user_id: '',
        uid: '',
        type: 'QR',
        expires_at: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // In a real app, we would search/dropdown for users. 
    // For this simple version, we put User ID manually.

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await CardService.createCard({
                user_id: parseInt(formData.user_id),
                uid: formData.uid || undefined, // Allow backend to generate if empty
                type: formData.type as 'QR' | 'RFID',
                expires_at: formData.expires_at || undefined
            });
            navigate('/cards');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Erreur lors de la création');
        } finally {
            setLoading(false);
        }
    };

    const [showScanner, setShowScanner] = useState(false);
    const [scannedUid, setScannedUid] = useState<string | null>(null);

    useEffect(() => {
        let scanner: Html5QrcodeScanner | null = null;

        if (showScanner) {
            // Give the DOM a moment to render the #reader div
            const timer = setTimeout(() => {
                scanner = new Html5QrcodeScanner(
                    "reader",
                    { fps: 10, qrbox: { width: 250, height: 250 } },
                    /* verbose= */ false
                );

                scanner.render(
                    (decodedText) => {
                        setScannedUid(decodedText);
                        // Optional: stop scanning after success
                        if (scanner) {
                            scanner.clear().catch(error => console.error("Failed to clear scanner", error));
                        }
                    },
                    (error) => {
                        // console.error(error); // Quiet mode for scan errors
                    }
                );
            }, 100);

            return () => {
                clearTimeout(timer);
                if (scanner) {
                    scanner.clear().catch(error => console.error("Failed to clear scanner on unmount", error));
                }
            };
        }
    }, [showScanner]);

    const simulateScan = () => {
        setLoading(true);
        setTimeout(() => {
            const mockUid = `QR-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
            setScannedUid(mockUid);
            setLoading(false);
        }, 1500);
    };

    const handleUseScanned = () => {
        if (scannedUid) {
            setFormData(prev => ({ ...prev, uid: scannedUid }));
            setShowScanner(false);
            setScannedUid(null);
        }
    };

    return (
        <div className="assign-page">
            <h1 className="page-title">Attribuer une nouvelle carte</h1>

            <div className="form-container">
                <div className="assignment-types">
                    <button
                        className={`type-toggle ${!showScanner ? 'active' : ''}`}
                        onClick={() => setShowScanner(false)}
                    >
                        Saisie Manuelle
                    </button>
                    <button
                        className={`type-toggle ${showScanner ? 'active' : ''}`}
                        onClick={() => setShowScanner(true)}
                    >
                        Scanner QR Code
                    </button>
                </div>

                {showScanner ? (
                    <div className="scanner-simulation">
                        <div className="scanner-view">
                            <div id="reader" style={{ width: '100%', maxWidth: '400px' }}></div>
                            {!scannedUid && <div className="scanner-overlay"></div>}
                            {!scannedUid && <p style={{ position: 'absolute', bottom: '1rem', width: '100%', textAlign: 'center', zIndex: 10 }}>Placez le QR code devant la caméra</p>}
                        </div>

                        {scannedUid && (
                            <div className="scan-result glass-card" style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid var(--success)' }}>
                                <p style={{ color: 'var(--success)', fontWeight: 'bold', marginBottom: '0.5rem' }}>✓ QR Code Détecté</p>
                                <code style={{ fontSize: '1.2rem', display: 'block', marginBottom: '1rem' }}>{scannedUid}</code>
                                <button className="btn-primary" onClick={handleUseScanned}>
                                    Utiliser cet UID
                                </button>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button className="btn-secondary" onClick={() => setShowScanner(false)}>
                                Annuler
                            </button>
                            {!scannedUid && (
                                <button className="btn-primary" onClick={simulateScan} disabled={loading}>
                                    {loading ? 'Recherche...' : 'Simuler un scan sans caméra'}
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        {error && <div className="error-message">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">UID (RFID/QR)</label>
                                <input
                                    type="text"
                                    name="uid"
                                    className="form-input"
                                    value={formData.uid}
                                    onChange={handleChange}
                                    placeholder="Scannez ou entrez manuellement"
                                />
                                <small style={{ color: '#6b7280' }}>Laissez vide pour auto-générer</small>
                            </div>

                            <div className="form-group">
                                <label className="form-label">ID Utilisateur</label>
                                <input
                                    type="number"
                                    name="user_id"
                                    className="form-input"
                                    value={formData.user_id}
                                    onChange={handleChange}
                                    placeholder="Ex: 1"
                                    required
                                />
                                <small style={{ color: '#6b7280' }}>Entrez l'ID de l'utilisateur (voir liste utilisateurs)</small>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Type de carte</label>
                                <select
                                    name="type"
                                    className="form-input"
                                    value={formData.type}
                                    onChange={handleChange}
                                >
                                    <option value="QR">QR Code</option>
                                    <option value="RFID">RFID</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Date d'expiration (Optionnel)</label>
                                <input
                                    type="date"
                                    name="expires_at"
                                    className="form-input"
                                    value={formData.expires_at}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn-secondary" onClick={() => navigate('/cards')}>
                                    Annuler
                                </button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    {loading ? 'Création...' : 'Créer et Attribuer'}
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default AssignCard;
