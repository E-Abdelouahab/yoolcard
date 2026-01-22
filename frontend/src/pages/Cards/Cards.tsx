import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import CardService from '../../services/cardService';
import type { CardFilters } from '../../services/cardService';
import type { Card } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import './Cards.css';

const Cards: React.FC = () => {
    const [cards, setCards] = useState<Card[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState<CardFilters>({
        page: 1,
        limit: 10,
        search: '',
        status: '',
        type: ''
    });

    const navigate = useNavigate();

    const fetchCards = async () => {
        setLoading(true);
        try {
            const data = await CardService.getCards({ ...filters, page });
            setCards(data.cards);
            setTotal(data.total);
        } catch (error) {
            console.error('Failed to fetch cards', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCards();
    }, [page, filters.search, filters.status, filters.type]);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters(prev => ({ ...prev, search: e.target.value }));
        setPage(1);
    };

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setPage(1);
    };

    return (
        <div className="cards-page">
            <div className="cards-header">
                <h1 className="cards-title">Gestion des Cartes</h1>
                <div className="header-actions">
                    <Link to="/cards/new" className="btn-primary">
                        <Plus size={18} />
                        Attribuer une carte
                    </Link>
                </div>
            </div>

            <div className="filters-bar">
                <div style={{ position: 'relative' }}>
                    <input
                        type="text"
                        placeholder="Rechercher par UID ou Nom..."
                        className="filter-input"
                        value={filters.search}
                        onChange={handleSearch}
                        style={{ paddingLeft: '2rem' }}
                    />
                    <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '0.75rem', color: '#9ca3af' }} />
                </div>

                <select name="status" className="filter-select" onChange={handleFilterChange} value={filters.status}>
                    <option value="">Tous les statuts</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspendue</option>
                    <option value="expired">Expirée</option>
                </select>

                <select name="type" className="filter-select" onChange={handleFilterChange} value={filters.type}>
                    <option value="">Tous les types</option>
                    <option value="QR">QR Code</option>
                    <option value="RFID">RFID</option>
                </select>
            </div>

            <div className="cards-table-container">
                <table className="cards-table">
                    <thead>
                        <tr>
                            <th>UID</th>
                            <th>Utilisateur</th>
                            <th>Type</th>
                            <th>Statut</th>
                            <th>Date d'expiration</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center' }}>Chargement...</td></tr>
                        ) : cards.length === 0 ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center' }}>Aucune carte trouvée</td></tr>
                        ) : (
                            cards.map(card => (
                                <tr key={card.id}>
                                    <td style={{ fontFamily: 'monospace' }}>{card.uid}</td>
                                    <td>{card.user?.full_name || 'N/A'}</td>
                                    <td>{card.type}</td>
                                    <td><StatusBadge status={card.status} /></td>
                                    <td>
                                        {card.expires_at && !isNaN(new Date(card.expires_at).getTime())
                                            ? new Date(card.expires_at).toLocaleDateString()
                                            : (card.expires_at ? 'Date Invalide' : 'Illimité')}
                                    </td>
                                    <td>
                                        <button className="action-btn" onClick={() => navigate(`/cards/${card.id}`)}>
                                            Détails
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="pagination">
                <span>Total: {total}</span>
                <div>
                    <button
                        className="pagination-btn"
                        disabled={page === 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                    >
                        Précédent
                    </button>
                    <span style={{ margin: '0 1rem' }}>Page {page}</span>
                    <button
                        className="pagination-btn"
                        disabled={cards.length < (filters.limit || 10)}
                        onClick={() => setPage(p => p + 1)}
                    >
                        Suivant
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cards;
