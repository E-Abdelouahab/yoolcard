import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Mail, Phone } from 'lucide-react';
import UserService from '../../services/userService';
import type { User } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';
import './Users.css';

const Users: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        status: 'active' as const,
        roles: ['student']
    });
    const [formLoading, setFormLoading] = useState(false);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await UserService.getUsers({
                page,
                search,
                status: statusFilter
            });
            setUsers(data.users);
            setTotal(data.total);
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchUsers();
        }, 300);
        return () => clearTimeout(timer);
    }, [page, search, statusFilter]);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) return;
        try {
            await UserService.deleteUser(id);
            fetchUsers();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const handleOpenModal = (user?: User) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                full_name: user.full_name,
                email: user.email,
                phone: user.phone || '',
                password: '',
                status: user.status as any,
                roles: (user as any).roles?.map((r: any) => r.role) || ['student']
            });
        } else {
            setEditingUser(null);
            setFormData({
                full_name: '',
                email: '',
                phone: '',
                password: '',
                status: 'active',
                roles: ['student']
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            if (editingUser) {
                await UserService.updateUser(editingUser.id, formData);
            } else {
                await UserService.createUser(formData);
            }
            setIsModalOpen(false);
            fetchUsers();
            alert(`Utilisateur ${editingUser ? 'modifié' : 'créé'} avec succès!`);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Erreur lors de l\'enregistrement');
        } finally {
            setFormLoading(false);
        }
    };

    return (
        <div className="users-page">
            <div className="users-header">
                <h1 className="users-title">Gestion des Utilisateurs</h1>
                <button className="btn-primary" onClick={() => handleOpenModal()}>
                    <Plus size={18} />
                    Ajouter un utilisateur
                </button>
            </div>

            <div className="filters-bar">
                <div style={{ position: 'relative', flex: 1 }}>
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou email..."
                        className="filter-input"
                        value={search}
                        onChange={handleSearch}
                        style={{ paddingLeft: '2.5rem' }}
                    />
                    <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                </div>

                <select
                    className="filter-select"
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                >
                    <option value="">Tous les statuts</option>
                    <option value="active">Actifs</option>
                    <option value="inactive">Inactifs</option>
                    <option value="banned">Bannis</option>
                </select>
            </div>

            <div className="users-grid">
                {loading ? (
                    <div className="loading-container">Chargement...</div>
                ) : users.length === 0 ? (
                    <div className="empty-container">Aucun utilisateur trouvé</div>
                ) : (
                    users.map(user => (
                        <div key={user.id} className="user-card glass-card">
                            <div className="user-card-header">
                                <div className="user-avatar">
                                    {user.full_name.charAt(0)}
                                </div>
                                <div className="user-info">
                                    <h3 className="user-name">{user.full_name}</h3>
                                    <StatusBadge status={user.status} />
                                </div>
                                <div className="user-actions">
                                    <button className="icon-btn edit" title="Modifier" onClick={() => handleOpenModal(user)}>
                                        <Edit2 size={16} />
                                    </button>
                                    <button className="icon-btn delete" title="Supprimer" onClick={() => handleDelete(user.id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="user-details">
                                <div className="detail-item">
                                    <Mail size={14} className="detail-icon" />
                                    <span>{user.email}</span>
                                </div>
                                {user.phone && (
                                    <div className="detail-item">
                                        <Phone size={14} className="detail-icon" />
                                        <span>{user.phone}</span>
                                    </div>
                                )}
                            </div>

                            <div className="user-footer">
                                <span className="user-roles">
                                    {(user as any).roles?.map((r: any) => (
                                        <span
                                            key={r.role}
                                            className={`role-badge ${r.role === 'admin' ? 'role-admin' : 'role-student'}`}
                                        >
                                            {r.role === 'admin' ? '👑 Admin' : '🎓 Étudiant'}
                                        </span>
                                    )) || <span className="role-badge role-student">🎓 Étudiant</span>}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content glass-card">
                        <div className="modal-header">
                            <h2>{editingUser ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}</h2>
                            <button className="close-modal" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit} className="user-form">
                            <div className="form-group">
                                <label>Nom Complet</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.full_name}
                                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                    placeholder="Ex: John Doe"
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="email@exemple.com"
                                />
                            </div>
                            <div className="form-group">
                                <label>Téléphone</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+212 ..."
                                />
                            </div>
                            <div className="form-group">
                                <label>Mot de passe {!editingUser && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input
                                    type="password"
                                    required={!editingUser}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    placeholder={editingUser ? "Laisser vide pour ne pas changer" : "Entrez le mot de passe"}
                                />
                                {editingUser && (
                                    <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                                        Laissez vide si vous ne souhaitez pas modifier le mot de passe
                                    </small>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Statut</label>
                                <select
                                    value={formData.status}
                                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                                >
                                    <option value="active">Actif</option>
                                    <option value="inactive">Inactif</option>
                                    <option value="banned">Banni</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Rôle</label>
                                <select
                                    value={formData.roles[0] || 'student'}
                                    onChange={e => setFormData({ ...formData, roles: [e.target.value] })}
                                >
                                    <option value="student">Étudiant</option>
                                    <option value="admin">Administrateur</option>
                                </select>
                                <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                                    Les administrateurs ont accès à toutes les fonctionnalités
                                </small>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button type="submit" className="btn-primary" disabled={formLoading}>
                                    {formLoading ? 'Enregistrement...' : 'Enregistrer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="pagination">
                <span>Total: {total}</span>
                <div className="pagination-controls">
                    <button
                        className="pagination-btn"
                        disabled={page === 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                    >
                        Précédent
                    </button>
                    <span className="page-indicator">Page {page}</span>
                    <button
                        className="pagination-btn"
                        disabled={users.length < 10}
                        onClick={() => setPage(p => p + 1)}
                    >
                        Suivant
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Users;
