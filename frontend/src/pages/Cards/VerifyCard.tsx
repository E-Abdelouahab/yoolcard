import React, { useState } from 'react';
import { Search, ShieldCheck, ShieldAlert, User, Calendar } from 'lucide-react';
import CardService from '../../services/cardService';
import './VerifyCard.css';

const VerifyCard: React.FC = () => {
    const [uid, setUid] = useState('');
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uid.trim()) return;

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const data = await CardService.verifyCard(uid);
            setResult(data);
        } catch (err: any) {
            if (err.response?.status === 404) {
                setResult(err.response.data);
            } else {
                setError('Erreur lors de la vérification');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="verify-page">
            <h1 className="page-title">Vérification de Carte</h1>
            <p className="page-subtitle">Vérifiez instantanément la validité d'une carte et l'accès associé.</p>

            <div className="verify-container">
                <form onSubmit={handleVerify} className="verify-form glass-card">
                    <div className="search-input-wrapper">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Entrez l'UID de la carte (ex: QR-2026...)"
                            value={uid}
                            onChange={(e) => setUid(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Vérification...' : 'Vérifier'}
                        </button>
                    </div>
                </form>

                {error && <div className="error-message">{error}</div>}

                {result && (
                    <div className={`result-card glass-card ${result.isValid ? 'valid' : 'invalid'}`}>
                        <div className="result-header">
                            {result.isValid ? (
                                <div className="result-icon success">
                                    <ShieldCheck size={48} />
                                </div>
                            ) : (
                                <div className="result-icon error">
                                    <ShieldAlert size={48} />
                                </div>
                            )}
                            <div className="result-title">
                                <h2>{result.isValid ? 'Accès Autorisé' : 'Accès Refusé'}</h2>
                                <p className="status-label">{result.message}</p>
                            </div>
                        </div>

                        {result.card && (
                            <div className="result-details">
                                <div className="detail-item">
                                    <User size={18} />
                                    <div>
                                        <label>Utilisateur</label>
                                        <p>{result.user?.fullName || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="detail-item">
                                    <ShieldCheck size={18} />
                                    <div>
                                        <label>Type de Carte</label>
                                        <p>{result.card.type}</p>
                                    </div>
                                </div>
                                <div className="detail-item">
                                    <Calendar size={18} />
                                    <div>
                                        <label>Date de vérification</label>
                                        <p>{new Date().toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="validation-checks">
                            {result.validations?.map((check: any, index: number) => (
                                <div key={index} className={`check-row ${check.passed ? 'passed' : 'failed'}`}>
                                    <span className="check-dot"></span>
                                    <span className="check-name">{check.check.replace('_', ' ')}</span>
                                    <span className="check-status">{check.passed ? 'OK' : 'Echec'}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyCard;
