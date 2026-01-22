import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ban, CheckCircle, Trash2 } from 'lucide-react';
import CardService from '../../services/cardService';
import type { Card } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import './CardDetail.css';

const CardDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [card, setCard] = useState<Card | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const fetchCard = async () => {
        try {
            const data = await CardService.getCardById(Number(id));
            setCard(data);
        } catch (error) {
            console.error('Failed to fetch card', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCard();
    }, [id]);

    const handleStatusChange = async (newStatus: string) => {
        if (!card) return;
        if (!window.confirm(`Voulez-vous vraiment changer le statut en "${newStatus}" ?`)) return;

        setProcessing(true);
        try {
            console.log('Updating card status:', { cardId: card.id, newStatus });
            const updated = await CardService.updateCard(card.id, { status: newStatus as any });
            console.log('Card updated successfully:', updated);
            setCard(updated);
            alert(`Succès! Le statut a été mis à jour en "${newStatus}".`);
        } catch (error: any) {
            console.error('Error updating card:', error);
            console.error('Error details:', error.response?.data);
            alert(`Erreur lors de la mise à jour: ${error.response?.data?.message || error.message}`);
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async () => {
        if (!card) return;
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette carte ? Cette action est irréversible.')) return;

        setProcessing(true);
        try {
            console.log('Deleting card:', card.id);
            await CardService.deleteCard(card.id);
            console.log('Card deleted successfully');
            alert('La carte a été supprimée avec succès.');
            navigate('/cards');
        } catch (error: any) {
            console.error('Error deleting card:', error);
            console.error('Error details:', error.response?.data);
            alert(`Erreur lors de la suppression: ${error.response?.data?.message || error.message}`);
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Chargement...</div>;
    if (!card) return <div className="p-8 text-center">Carte introuvable</div>;

    return (
        <div className="card-detail-page">
            <button className="back-link" onClick={() => navigate('/cards')}>
                <ArrowLeft size={16} />
                Retour à la liste
            </button>

            <div className="detail-header">
                <h1 className="detail-title">Détails de la Carte</h1>
                <StatusBadge status={card.status} />
            </div>

            <div className="detail-grid">
                <div className="detail-card">
                    <h3>Informations Générales</h3>
                    <div className="info-row">
                        <span className="label">UID:</span>
                        <span className="value monospace">{card.uid}</span>
                    </div>
                    <div className="info-row">
                        <span className="label">Type:</span>
                        <span className="value">{card.type}</span>
                    </div>
                    <div className="info-row">
                        <span className="label">Créée le:</span>
                        <span className="value">
                            {!isNaN(new Date(card.created_at).getTime())
                                ? new Date(card.created_at).toLocaleDateString()
                                : 'N/A'}
                        </span>
                    </div>
                    <div className="info-row">
                        <span className="label">Expire le:</span>
                        <span className="value">
                            {card.expires_at
                                ? (!isNaN(new Date(card.expires_at).getTime())
                                    ? new Date(card.expires_at).toLocaleDateString()
                                    : 'Date Invalide')
                                : 'Jamais'}
                        </span>
                    </div>
                </div>

                <div className="detail-card">
                    <h3>Utilisateur Associé</h3>
                    {card.user ? (
                        <>
                            <div className="info-row">
                                <span className="label">Nom:</span>
                                <span className="value">{card.user.full_name}</span>
                            </div>
                            <div className="info-row">
                                <span className="label">Email:</span>
                                <span className="value">{card.user.email}</span>
                            </div>
                            <div className="info-row">
                                <span className="label">Statut Compte:</span>
                                <span className="value"><StatusBadge status={card.user.status} /></span>
                            </div>
                        </>
                    ) : (
                        <p className="text-gray-500">Aucun utilisateur associé</p>
                    )}
                </div>
            </div>

            <div className="actions-section">
                <h3>Actions</h3>
                <div className="action-buttons">
                    {card.status !== 'active' && (
                        <button
                            className="btn-action activate"
                            onClick={() => handleStatusChange('active')}
                            disabled={processing}
                        >
                            <CheckCircle size={16} /> Activer
                        </button>
                    )}

                    {card.status !== 'suspended' && (
                        <button
                            className="btn-action suspend"
                            onClick={() => handleStatusChange('suspended')}
                            disabled={processing}
                        >
                            <Ban size={16} /> Suspendre
                        </button>
                    )}

                    {/* Example of renew or other actions could go here */}

                    <button
                        className="btn-action delete"
                        onClick={handleDelete}
                        disabled={processing}
                    >
                        <Trash2 size={16} /> Supprimer
                    </button>
                </div>
            </div>

            {/* Event History Logs */}
            <div className="history-section">
                <h3>Historique des événements</h3>
                <div className="history-list">
                    {card.events && card.events.length > 0 ? (
                        card.events.map((event: any) => (
                            <div key={event.id} className="history-item">
                                <div className="history-dot"></div>
                                <div className="history-content">
                                    <div className="history-meta">
                                        <span className="history-type">{event.event_type}</span>
                                        <span className="history-date">
                                            {!isNaN(new Date(event.created_at).getTime())
                                                ? new Date(event.created_at).toLocaleString()
                                                : 'Date Invalide'}
                                        </span>
                                    </div>
                                    <p className="history-msg">{event.message}</p>
                                    {event.actor && (
                                        <span className="history-actor">Par {event.actor.full_name}</span>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p style={{ color: '#6b7280', fontStyle: 'italic' }}>Aucun événement enregistré.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CardDetail;
