import { useState, useEffect, useCallback } from 'react';
import { DataTable, Badge, Button, Modal, ImageUpload } from '../components/ui';
import { TableColumn, AdminUser, AdminRole, Permission, DEFAULT_ROLE_PERMISSIONS } from '../../types/admin';
import { useToast, useConfirm } from '../../components/common';
import { adminUserService, CreateUserDto, UpdateUserDto, UserFilters } from '../../services/admin/userService';
import { useApiError } from '../../hooks/useApiError';
import { useAdmin } from '../context/AdminContext';

/**
 * Users Management Page
 * Full CRUD for managing admin users
 */

const roleOptions: { value: AdminRole; label: string; color: string }[] = [
  { value: 'super_admin', label: 'Super Admin', color: 'danger' },
  { value: 'admin', label: 'Administrateur', color: 'primary' },
  { value: 'manager', label: 'Manager', color: 'secondary' },
  { value: 'editor', label: 'Éditeur', color: 'warning' },
  { value: 'viewer', label: 'Lecteur', color: 'default' },
];

const UsersManagementPage = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [roleFilter, setRoleFilterState] = useState<string>('all');
  const [statusFilter, setStatusFilterState] = useState<'active' | 'inactive' | 'all'>('all');
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0 });

  // Wrapper functions to reset pagination when filters change
  const setRoleFilter = (role: string) => {
    setRoleFilterState(role);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const setStatusFilter = (status: 'active' | 'inactive' | 'all') => {
    setStatusFilterState(status);
    setPagination(prev => ({ ...prev, page: 1 }));
  };
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();
  const { user: currentUser } = useAdmin();

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<CreateUserDto & { confirmPassword?: string }>>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: 'viewer',
    permissions: [],
    avatar: '',
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const filters: UserFilters = {
        page: pagination.page,
        pageSize: pagination.pageSize,
      };
      
      if (roleFilter !== 'all') {
        filters.role = roleFilter;
      }
      
      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }

      const response = await adminUserService.getAll(filters);
      setUsers(response.items || []);
      setPagination(prev => ({ ...prev, total: response.total || 0 }));
    } catch (error) {
      handleError(error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, roleFilter, statusFilter, handleError]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const columns: TableColumn<AdminUser>[] = [
    {
      key: 'firstName',
      label: 'Utilisateur',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex-shrink-0">
            {row.avatar ? (
              <img src={row.avatar} alt={`${row.firstName} ${row.lastName}`} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-secondary/10 flex items-center justify-center text-secondary font-bold">
                {row.firstName?.charAt(0)}{row.lastName?.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-900 dark:text-white truncate">
              {row.firstName} {row.lastName}
            </p>
            <p className="text-xs text-gray-500 truncate">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Téléphone',
      hideOnMobile: true,
      render: (_, row) => (
        <span className="text-gray-600 dark:text-gray-400">
          {row.phone || '-'}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Rôle',
      sortable: true,
      render: (_, row) => {
        const roleOption = roleOptions.find(r => r.value === row.role);
        return (
          <Badge variant={roleOption?.color as 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' || 'default'}>
            {roleOption?.label || row.role}
          </Badge>
        );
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
      hideOnMobile: true,
      hideOnTablet: true,
      render: (_, row) => (
        <span className="text-sm text-gray-500">
          {row.lastLogin ? new Date(row.lastLogin).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }) : 'Jamais'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Créé le',
      sortable: true,
      hideOnMobile: true,
      render: (_, row) => (
        <span className="text-sm text-gray-500">
          {new Date(row.createdAt).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      ),
    },
  ];

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      phone: '',
      role: 'viewer',
      permissions: DEFAULT_ROLE_PERMISSIONS['viewer'],
      avatar: '',
    });
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowModal(true);
  };

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      role: user.role,
      permissions: user.permissions || [],
      avatar: user.avatar || '',
      password: '',
      confirmPassword: '',
    });
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowModal(true);
  };

  const handleRoleChange = (role: AdminRole) => {
    // When role changes, update permissions to default for that role
    setFormData({
      ...formData,
      role,
      permissions: DEFAULT_ROLE_PERMISSIONS[role] || [],
    });
  };

  // Password strength validation regex (matches backend requirements)
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return 'Le mot de passe doit contenir au moins 8 caractères';
    }
    if (!passwordRegex.test(password)) {
      return 'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&)';
    }
    return null;
  };

  const validateForm = (): boolean => {
    if (!formData.email?.trim()) {
      toast.error('L\'email est requis');
      return false;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Veuillez fournir une adresse email valide');
      return false;
    }

    if (!formData.firstName?.trim()) {
      toast.error('Le prénom est requis');
      return false;
    }

    if (!formData.lastName?.trim()) {
      toast.error('Le nom est requis');
      return false;
    }

    if (!formData.phone?.trim()) {
      toast.error('Le téléphone est requis');
      return false;
    }

    // Password validation only for new users or when password is provided
    if (!editingUser) {
      if (!formData.password?.trim()) {
        toast.error('Le mot de passe est requis');
        return false;
      }

      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        toast.error(passwordError);
        return false;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error('Les mots de passe ne correspondent pas');
        return false;
      }
    } else if (formData.password) {
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        toast.error(passwordError);
        return false;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error('Les mots de passe ne correspondent pas');
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);

    try {
      if (editingUser) {
        // Update existing user
        const updateData: UpdateUserDto = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          permissions: formData.permissions as Permission[],
          avatar: formData.avatar,
        };

        const updatedUser = await adminUserService.update(editingUser.id, updateData);
        setUsers(prev => prev.map(u => u.id === editingUser.id ? updatedUser : u));
        toast.success('Utilisateur mis à jour avec succès');
      } else {
        // Create new user
        const createData: CreateUserDto = {
          email: formData.email!,
          password: formData.password!,
          firstName: formData.firstName!,
          lastName: formData.lastName!,
          phone: formData.phone!,
          role: formData.role!,
          permissions: formData.permissions as string[],
          avatar: formData.avatar,
        };

        const newUser = await adminUserService.create(createData);
        setUsers(prev => [newUser, ...prev]);
        toast.success('Utilisateur créé avec succès');
      }
      setShowModal(false);
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (user: AdminUser) => {
    try {
      const updatedUser = await adminUserService.toggleActive(user.id);
      setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
      toast.success(updatedUser.isActive ? 'Utilisateur activé' : 'Utilisateur désactivé');
    } catch (error) {
      handleError(error);
    }
  };

  const handleUnlockAccount = async (user: AdminUser) => {
    try {
      await adminUserService.unlockAccount(user.id);
      toast.success('Compte déverrouillé avec succès');
    } catch (error) {
      handleError(error);
    }
  };

  const handleDelete = async (id: string) => {
    // Prevent deleting current user
    if (currentUser?.id === id) {
      toast.error('Vous ne pouvez pas supprimer votre propre compte');
      return;
    }

    const userToDelete = users.find(u => u.id === id);
    if (userToDelete?.role === 'super_admin') {
      toast.error('Impossible de supprimer un Super Admin');
      return;
    }

    const confirmed = await confirm({
      title: 'Supprimer l\'utilisateur',
      message: 'Êtes-vous sûr de vouloir supprimer cet utilisateur? Cette action est irréversible.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await adminUserService.delete(id);
        setUsers(prev => prev.filter(u => u.id !== id));
        toast.success('Utilisateur supprimé avec succès');
      } catch (error) {
        handleError(error);
      }
    }
  };

  // No need to filter client-side - backend handles filtering
  // Just use the users array directly

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestion des Utilisateurs</h1>
          <p className="text-gray-500 mt-1">Gérez les comptes administrateurs et leurs permissions</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouvel Utilisateur
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        {/* Role Filter */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setRoleFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              roleFilter === 'all' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Tous les rôles
          </button>
          {roleOptions.map((role) => (
            <button
              key={role.value}
              onClick={() => setRoleFilter(role.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                roleFilter === role.value ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex gap-2">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === 'all' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === 'active' ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Actifs
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === 'inactive' ? 'bg-gray-500 text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Inactifs
          </button>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={users}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un utilisateur..."
        emptyMessage="Aucun utilisateur trouvé"
        onRowClick={openEditModal}
        actions={(row) => (
          <div className="flex items-center gap-1">
            {/* Edit user */}
            <button
              onClick={(e) => { e.stopPropagation(); openEditModal(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Modifier l'utilisateur"
            >
              <i className="bi bi-pencil text-gray-500"></i>
            </button>
            
            {/* Toggle active status - enables/disables user access */}
            <button
              onClick={(e) => { e.stopPropagation(); handleToggleActive(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hidden sm:block"
              title={row.isActive ? 'Désactiver le compte (bloquer l\'accès)' : 'Activer le compte (autoriser l\'accès)'}
            >
              <i className={`bi ${row.isActive ? 'bi-toggle-on text-green-500' : 'bi-toggle-off text-gray-400'} text-lg`}></i>
            </button>
            
            {/* Unlock account - clears rate limiting after too many failed login attempts */}
            <button
              onClick={(e) => { e.stopPropagation(); handleUnlockAccount(row); }}
              className="p-2 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg transition-colors hidden sm:block"
              title="Déverrouiller le compte (efface la limitation de tentatives de connexion)"
            >
              <i className="bi bi-unlock text-yellow-500"></i>
            </button>
            
            {/* Delete user - only for non-super_admin and not self */}
            {row.id !== currentUser?.id && row.role !== 'super_admin' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Supprimer définitivement l'utilisateur"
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
        title={editingUser ? 'Modifier l\'utilisateur' : 'Nouvel Utilisateur'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="secondary" onClick={handleSave} loading={saving} disabled={saving}>
              {editingUser ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Avatar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Photo de profil
            </label>
            <ImageUpload
              value={formData.avatar}
              onChange={(file, preview) => {
                if (preview && !Array.isArray(preview)) {
                  setFormData({ ...formData, avatar: preview });
                } else if (!file) {
                  setFormData({ ...formData, avatar: '' });
                }
              }}
              placeholder="Glissez-déposez une photo ou cliquez pour sélectionner"
            />
          </div>

          {/* Name Fields */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Prénom *
              </label>
              <input
                type="text"
                value={formData.firstName || ''}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                placeholder="Jean"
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
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                placeholder="Dupont"
              />
            </div>
          </div>

          {/* Contact Fields */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                placeholder="jean.dupont@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Téléphone *
              </label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                placeholder="+257 61 24 90 34"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rôle *
            </label>
            <select
              value={formData.role || 'viewer'}
              onChange={(e) => handleRoleChange(e.target.value as AdminRole)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
              disabled={editingUser?.role === 'super_admin' && currentUser?.role !== 'super_admin'}
            >
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Le rôle détermine les permissions par défaut de l'utilisateur
            </p>
          </div>

          {/* Password Fields - Only show for new users or optionally for edit */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
              {editingUser ? 'Modifier le mot de passe (optionnel)' : 'Mot de passe *'}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Mot de passe {!editingUser && '*'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password || ''}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                    placeholder={editingUser ? 'Laisser vide pour ne pas modifier' : '••••••••'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirmer le mot de passe {!editingUser && '*'}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword || ''}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary focus:border-transparent"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mt-2">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                <i className="bi bi-info-circle mr-1"></i>
                Exigences du mot de passe:
              </p>
              <ul className="text-xs text-gray-500 mt-1 ml-4 list-disc">
                <li>Au moins 8 caractères</li>
                <li>Au moins une lettre majuscule</li>
                <li>Au moins une lettre minuscule</li>
                <li>Au moins un chiffre</li>
                <li>Au moins un caractère spécial (@$!%*?&)</li>
              </ul>
            </div>
          </div>
        </div>
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default UsersManagementPage;
