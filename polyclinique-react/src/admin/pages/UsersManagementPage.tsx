import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { AdminUser, AdminRole, Permission } from '../../types/admin';
import { useToast, useConfirm } from '../../components/common';

/**
 * Users Management Page
 * Allows administrators to manage users and their roles
 */

// Mock users
const mockUsers: AdminUser[] = [
  {
    id: 'admin-001',
    email: 'admin@dukiretubane.bi',
    firstName: 'Admin',
    lastName: 'Principal',
    avatar: '',
    role: 'super_admin',
    permissions: ['dashboard.view', 'users.view', 'users.create', 'users.edit', 'users.delete'],
    isActive: true,
    lastLogin: '2026-01-29T10:00:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2026-01-29T10:00:00Z',
  },
  {
    id: 'admin-002',
    email: 'jean.habimana@dukiretubane.bi',
    firstName: 'Jean',
    lastName: 'Habimana',
    avatar: '',
    role: 'admin',
    permissions: ['dashboard.view', 'appointments.view', 'appointments.edit', 'news.view', 'news.create', 'news.edit'],
    isActive: true,
    lastLogin: '2026-01-28T14:30:00Z',
    createdAt: '2024-06-15T00:00:00Z',
    updatedAt: '2026-01-28T14:30:00Z',
  },
  {
    id: 'admin-003',
    email: 'marie.uwimana@dukiretubane.bi',
    firstName: 'Marie',
    lastName: 'Uwimana',
    avatar: '',
    role: 'editor',
    permissions: ['dashboard.view', 'news.view', 'news.create', 'news.edit', 'gallery.view', 'gallery.create', 'gallery.edit'],
    isActive: true,
    lastLogin: '2026-01-27T09:15:00Z',
    createdAt: '2024-09-01T00:00:00Z',
    updatedAt: '2026-01-27T09:15:00Z',
  },
  {
    id: 'admin-004',
    email: 'pierre.ndayisaba@dukiretubane.bi',
    firstName: 'Pierre',
    lastName: 'Ndayisaba',
    avatar: '',
    role: 'viewer',
    permissions: ['dashboard.view', 'appointments.view'],
    isActive: false,
    lastLogin: '2025-12-15T11:00:00Z',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-12-15T11:00:00Z',
  },
];

const roleLabels: Record<AdminRole, { label: string; color: 'secondary' | 'warning' | 'info' | 'default' }> = {
  super_admin: { label: 'Super Admin', color: 'secondary' },
  admin: { label: 'Administrateur', color: 'warning' },
  manager: { label: 'Manager', color: 'info' },
  editor: { label: 'Éditeur', color: 'info' },
  viewer: { label: 'Lecteur', color: 'default' },
};

const availablePermissions: { category: string; permissions: { key: Permission; label: string }[] }[] = [
  {
    category: 'Tableau de bord',
    permissions: [
      { key: 'dashboard.view', label: 'Voir le tableau de bord' },
    ],
  },
  {
    category: 'Utilisateurs',
    permissions: [
      { key: 'users.view', label: 'Voir les utilisateurs' },
      { key: 'users.create', label: 'Créer des utilisateurs' },
      { key: 'users.edit', label: 'Modifier les utilisateurs' },
      { key: 'users.delete', label: 'Supprimer des utilisateurs' },
    ],
  },
  {
    category: 'Rendez-vous',
    permissions: [
      { key: 'appointments.view', label: 'Voir les rendez-vous' },
      { key: 'appointments.create', label: 'Créer des rendez-vous' },
      { key: 'appointments.edit', label: 'Modifier les rendez-vous' },
      { key: 'appointments.delete', label: 'Supprimer des rendez-vous' },
    ],
  },
  {
    category: 'Articles',
    permissions: [
      { key: 'news.view', label: 'Voir les articles' },
      { key: 'news.create', label: 'Créer des articles' },
      { key: 'news.edit', label: 'Modifier les articles' },
      { key: 'news.delete', label: 'Supprimer des articles' },
    ],
  },
  {
    category: 'Galerie',
    permissions: [
      { key: 'gallery.view', label: 'Voir la galerie' },
      { key: 'gallery.create', label: 'Ajouter des images' },
      { key: 'gallery.edit', label: 'Modifier les images' },
      { key: 'gallery.delete', label: 'Supprimer des images' },
    ],
  },
  {
    category: 'Paramètres',
    permissions: [
      { key: 'settings.view', label: 'Voir les paramètres' },
      { key: 'settings.edit', label: 'Modifier les paramètres' },
    ],
  },
];

const UsersManagementPage = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  // Form data
  const [formData, setFormData] = useState<Partial<AdminUser> & { password?: string }>({
    firstName: '',
    lastName: '',
    email: '',
    role: 'viewer',
    permissions: ['dashboard.view'],
    isActive: true,
    password: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUsers(mockUsers);
      setLoading(false);
    };
    fetchData();
  }, []);

  const columns: TableColumn<AdminUser>[] = [
    {
      key: 'firstName',
      label: 'Utilisateur',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-semibold flex-shrink-0">
            {row.firstName.charAt(0)}{row.lastName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-900 dark:text-white truncate">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-500 truncate">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Rôle',
      sortable: true,
      render: (_, row) => {
        const config = roleLabels[row.role];
        return <Badge variant={config.color}>{config.label}</Badge>;
      },
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (_, row) => (
        <Badge variant={row.isActive ? 'success' : 'default'} dot>
          {row.isActive ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'lastLogin',
      label: 'Dernière connexion',
      sortable: true,
      render: (value) => value ? (
        <span className="text-sm text-gray-500">
          {new Date(value as string).toLocaleDateString('fr-FR')}
        </span>
      ) : <span className="text-gray-400">-</span>,
    },
  ];

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      role: 'viewer',
      permissions: ['dashboard.view'],
      isActive: true,
      password: '',
    });
    setShowModal(true);
  };

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setFormData({
      ...user,
      password: '',
    });
    setShowModal(true);
  };

  const toast = useToast();

  const handleSave = () => {
    if (!formData.email || !formData.firstName || !formData.lastName) {
      toast.warning('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!editingUser && !formData.password) {
      toast.warning('Veuillez définir un mot de passe pour le nouvel utilisateur');
      return;
    }

    if (editingUser) {
      setUsers(prev => prev.map(u =>
        u.id === editingUser.id ? { ...u, ...formData } as AdminUser : u
      ));
      toast.success('Utilisateur modifié avec succès');
    } else {
      const newUser: AdminUser = {
        ...formData,
        id: Date.now().toString(),
        avatar: '',
        createdAt: new Date().toISOString(),
      } as AdminUser;
      setUsers(prev => [...prev, newUser]);
      toast.success('Utilisateur créé avec succès');
    }
    setShowModal(false);
  };

  const { confirm, ConfirmDialogComponent } = useConfirm();

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Supprimer l\'utilisateur',
      message: 'Êtes-vous sûr de vouloir supprimer cet utilisateur? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    
    if (confirmed) {
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('Utilisateur supprimé avec succès');
    }
  };

  const togglePermission = (permission: Permission) => {
    const current = formData.permissions || [];
    if (current.includes(permission)) {
      setFormData({ ...formData, permissions: current.filter(p => p !== permission) });
    } else {
      setFormData({ ...formData, permissions: [...current, permission] });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Utilisateurs</h1>
          <p className="text-gray-500 mt-1">Gérez les comptes utilisateurs et leurs permissions</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouvel Utilisateur
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{users.length}</p>
          <p className="text-sm text-gray-500">Total utilisateurs</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-green-600">{users.filter(u => u.isActive).length}</p>
          <p className="text-sm text-gray-500">Actifs</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-secondary">{users.filter(u => u.role === 'super_admin' || u.role === 'admin').length}</p>
          <p className="text-sm text-gray-500">Administrateurs</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <p className="text-2xl font-bold text-gray-400">{users.filter(u => !u.isActive).length}</p>
          <p className="text-sm text-gray-500">Inactifs</p>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={users}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un utilisateur..."
        emptyMessage="Aucun utilisateur"
        onRowClick={openEditModal}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              title="Modifier"
            >
              <i className="bi bi-pencil text-gray-500"></i>
            </button>
            {row.role !== 'super_admin' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                title="Supprimer"
              >
                <i className="bi bi-trash text-red-500"></i>
              </button>
            )}
          </div>
        )}
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingUser ? 'Modifier l\'Utilisateur' : 'Nouvel Utilisateur'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingUser ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Prénom *
              </label>
              <input
                type="text"
                value={formData.firstName || ''}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom *
              </label>
              <input
                type="text"
                value={formData.lastName || ''}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Email & Password */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!!editingUser}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {editingUser ? 'Nouveau mot de passe' : 'Mot de passe *'}
              </label>
              <input
                type="password"
                value={formData.password || ''}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingUser ? 'Laisser vide pour ne pas changer' : ''}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rôle
            </label>
            <select
              value={formData.role || 'viewer'}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as AdminRole })}
              disabled={editingUser?.role === 'super_admin'}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            >
              {Object.entries(roleLabels).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* Permissions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Permissions
            </label>
            <div className="space-y-4 max-h-64 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              {availablePermissions.map((category) => (
                <div key={category.category}>
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-2">{category.category}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {category.permissions.map((perm) => (
                      <label key={perm.key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.permissions?.includes(perm.key)}
                          onChange={() => togglePermission(perm.key)}
                          className="w-4 h-4 rounded text-secondary focus:ring-secondary"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive !== false}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded text-secondary focus:ring-secondary"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Compte actif</span>
          </label>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default UsersManagementPage;
