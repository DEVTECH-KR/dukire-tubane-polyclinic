import { useState, useEffect } from 'react';
import { useAdmin } from '../context';
import { Button, AvatarUpload, Modal } from '../components/ui';
import { adminUserService } from '../../services/admin';
import { authService } from '../../services/authService';
import { useApiError } from '../../hooks/useApiError';
import { useToast } from '../../components/common';

/**
 * Profile Page
 * Allows users to view and edit their profile information
 * Includes 2FA management
 */
const ProfilePage = () => {
  const { user, updateProfile, refreshUser } = useAdmin();
  const { handleError } = useApiError();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form data - initialized from current user
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    avatar: '',
    department: '',
    bio: '',
  });

  // Initialize form when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        avatar: user.avatar || '',
        phone: user.phone || '',
        department: '',
        bio: '',
      });
    }
  }, [user]);

  // Password change
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Password visibility toggles
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 2FA State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showSetup2FAModal, setShowSetup2FAModal] = useState(false);
  const [showDisable2FAModal, setShowDisable2FAModal] = useState(false);
  const [twoFactorSetup, setTwoFactorSetup] = useState<{
    secret: string;
    qrCode: string;
    backupCodes: string[];
  } | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [showDisablePassword, setShowDisablePassword] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [loading2FA, setLoading2FA] = useState(false);

  // Refresh user data on mount to ensure we have the latest info
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Sync 2FA status with user data
  useEffect(() => {
    if (user?.twoFactorEnabled !== undefined) {
      setTwoFactorEnabled(user.twoFactorEnabled);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);

    try {
      await adminUserService.updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        avatar: formData.avatar,
        phone: formData.phone,
      });

      // Update local context
      await updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        avatar: formData.avatar,
        phone: formData.phone,
      });

      // Refresh user data from server
      await refreshUser();

      toast.success('Profil mis à jour avec succès!');
      setIsEditing(false);
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas.');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    setSaving(true);
    try {
      await adminUserService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      });
      toast.success('Mot de passe modifié avec succès!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  // 2FA Functions
  const handleSetup2FA = async () => {
    setLoading2FA(true);
    try {
      const setup = await authService.setup2FA();
      setTwoFactorSetup(setup);
      setShowSetup2FAModal(true);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading2FA(false);
    }
  };

  const handleEnable2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Veuillez entrer un code à 6 chiffres');
      return;
    }

    setLoading2FA(true);
    try {
      const result = await authService.enable2FA(verificationCode);
      setBackupCodes(result.backupCodes);
      setShowBackupCodes(true);
      setTwoFactorEnabled(true);
      setShowSetup2FAModal(false);
      setVerificationCode('');
      setTwoFactorSetup(null);
      toast.success('Authentification à deux facteurs activée!');
      await refreshUser();
    } catch (error) {
      handleError(error);
    } finally {
      setLoading2FA(false);
    }
  };

  const handleDisable2FA = async () => {
    if (!disablePassword) {
      toast.error('Veuillez entrer votre mot de passe');
      return;
    }

    setLoading2FA(true);
    try {
      await authService.disable2FA(disablePassword);
      setTwoFactorEnabled(false);
      setShowDisable2FAModal(false);
      setDisablePassword('');
      toast.success('Authentification à deux facteurs désactivée');
      await refreshUser();
    } catch (error) {
      handleError(error);
    } finally {
      setLoading2FA(false);
    }
  };

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    toast.success('Codes de secours copiés!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-0">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Mon Profil</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Gérez vos informations personnelles et paramètres de compte</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-primary to-primary/80 px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <AvatarUpload
              value={formData.avatar}
              onChange={(url) => setFormData({ ...formData, avatar: url })}
              userId={user?.id}
              size="xl"
              disabled={!isEditing}
              onUploadStart={() => setSaving(true)}
              onUploadEnd={() => setSaving(false)}
              onError={(error) => toast.error(error)}
            />
            <div className="text-center sm:text-left text-white">
              <h2 className="text-xl sm:text-2xl text-white font-bold">{user?.firstName} {user?.lastName}</h2>
              <p className="text-white/80 text-sm sm:text-base break-all">{user?.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm capitalize">
                {user?.role.replace('_', ' ')}
              </span>
              {isEditing && (
                <p className="text-white/60 text-xs sm:text-sm mt-2">
                  <i className="bi bi-info-circle mr-1"></i>
                  Cliquez sur la photo pour la modifier
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Informations Personnelles</h3>
            {!isEditing ? (
              <Button variant="outline" size="sm" icon="bi-pencil" onClick={() => setIsEditing(true)}>
                Modifier
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                  Annuler
                </Button>
                <Button variant="secondary" size="sm" icon="bi-check-lg" loading={saving} onClick={handleSaveProfile}>
                  Enregistrer
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Prénom
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                disabled={!isEditing}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-500 text-sm sm:text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                disabled={!isEditing}
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-500 text-sm sm:text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Adresse email
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-500 text-sm sm:text-base"
              />
              <p className="text-xs text-gray-500 mt-1">L'email ne peut pas être modifié</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!isEditing}
                placeholder="+257 79 XXX XXX"
                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-500 text-sm sm:text-base"
              />
            </div>
            {/* Avatar info - shown when editing */}
            {isEditing && formData.avatar && (
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Photo de profil
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <img
                    src={formData.avatar || '/assets/img/team/default-avatar.png'}
                    alt="Avatar actuel"
                    className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {formData.avatar || 'Aucune photo définie'}
                    </p>
                    <p className="text-xs text-gray-500">
                      Cliquez sur votre photo ci-dessus pour la modifier
                    </p>
                  </div>
                  {formData.avatar && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, avatar: '' })}
                      className="px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Supprimer
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Two-Factor Authentication Section */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              twoFactorEnabled 
                ? 'bg-green-100 dark:bg-green-900/30' 
                : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <i className={`bi bi-shield-lock text-xl ${
                twoFactorEnabled ? 'text-green-600' : 'text-gray-500'
              }`}></i>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Authentification à deux facteurs (2FA)
              </h3>
              <p className="text-sm text-gray-500">
                {twoFactorEnabled 
                  ? 'Votre compte est protégé par 2FA' 
                  : 'Ajoutez une couche de sécurité supplémentaire'}
              </p>
            </div>
          </div>
          
          {twoFactorEnabled ? (
            <Button 
              variant="outline" 
              size="sm" 
              icon="bi-shield-x"
              onClick={() => setShowDisable2FAModal(true)}
              className="text-red-600 border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              Désactiver
            </Button>
          ) : (
            <Button 
              variant="secondary" 
              size="sm" 
              icon="bi-shield-check"
              onClick={handleSetup2FA}
              loading={loading2FA}
            >
              Activer 2FA
            </Button>
          )}
        </div>

        {twoFactorEnabled && (
          <div className="mt-4 p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
            <div className="flex items-start gap-3">
              <i className="bi bi-check-circle text-green-600 mt-0.5"></i>
              <div>
                <p className="text-sm text-green-800 dark:text-green-300 font-medium">
                  2FA est activé
                </p>
                <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                  Vous devrez entrer un code depuis votre application d'authentification lors de chaque connexion.
                </p>
              </div>
            </div>
          </div>
        )}

        {!twoFactorEnabled && (
          <div className="mt-4 p-3 sm:p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
            <div className="flex items-start gap-3">
              <i className="bi bi-exclamation-triangle text-yellow-600 mt-0.5"></i>
              <div>
                <p className="text-sm text-yellow-800 dark:text-yellow-300 font-medium">
                  Recommandé
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                  L'authentification à deux facteurs ajoute une couche de sécurité supplémentaire à votre compte en exigeant un code temporaire en plus de votre mot de passe.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security Section - Password Change */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Changer le mot de passe</h3>
        
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mot de passe actuel
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label={showCurrentPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showCurrentPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nouveau mot de passe
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label={showNewPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showNewPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Minimum 8 caractères</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-sm sm:text-base"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
          <div className="pt-2">
            <Button type="submit" variant="secondary" icon="bi-shield-lock" loading={saving}>
              Changer le mot de passe
            </Button>
          </div>
        </form>
      </div>

      {/* Account Info */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Informations du Compte</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
          <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-gray-500">Rôle</span>
            <span className="font-medium text-gray-900 dark:text-white capitalize">{user?.role.replace('_', ' ')}</span>
          </div>
          <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-gray-500">Statut</span>
            <span className={`font-medium ${user?.isActive ? 'text-green-600' : 'text-red-600'}`}>
              {user?.isActive ? 'Actif' : 'Inactif'}
            </span>
          </div>
          <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-gray-500">2FA</span>
            <span className={`font-medium ${twoFactorEnabled ? 'text-green-600' : 'text-gray-500'}`}>
              {twoFactorEnabled ? 'Activé' : 'Désactivé'}
            </span>
          </div>
          <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span className="text-gray-500">Dernière connexion</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString('fr-FR', { dateStyle: 'medium' }) : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* 2FA Setup Modal */}
      <Modal
        isOpen={showSetup2FAModal}
        onClose={() => {
          setShowSetup2FAModal(false);
          setTwoFactorSetup(null);
          setVerificationCode('');
        }}
        title="Configurer l'authentification à deux facteurs"
        size="md"
      >
        <div className="space-y-6">
          {twoFactorSetup && (
            <>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Scannez ce QR code avec votre application d'authentification (Google Authenticator, Authy, etc.)
                </p>
                <div className="inline-block p-4 bg-white rounded-xl shadow-sm">
                  <img 
                    src={twoFactorSetup.qrCode} 
                    alt="QR Code 2FA" 
                    className="w-48 h-48 mx-auto"
                  />
                </div>
              </div>

              <div className="p-3 sm:p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <p className="text-xs text-gray-500 mb-2">Ou entrez ce code manuellement:</p>
                <code className="block text-sm font-mono bg-white dark:bg-gray-900 p-2 rounded border break-all">
                  {twoFactorSetup.secret}
                </code>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Code de vérification
                </label>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-center text-2xl tracking-widest font-mono"
                  maxLength={6}
                />
                <p className="text-xs text-gray-500 mt-2">
                  Entrez le code à 6 chiffres affiché dans votre application
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setShowSetup2FAModal(false);
                    setTwoFactorSetup(null);
                    setVerificationCode('');
                  }}
                >
                  Annuler
                </Button>
                <Button 
                  variant="secondary" 
                  className="flex-1"
                  onClick={handleEnable2FA}
                  loading={loading2FA}
                  disabled={verificationCode.length !== 6}
                >
                  Activer 2FA
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Disable 2FA Modal */}
      <Modal
        isOpen={showDisable2FAModal}
        onClose={() => {
          setShowDisable2FAModal(false);
          setDisablePassword('');
          setShowDisablePassword(false);
        }}
        title="Désactiver l'authentification à deux facteurs"
        size="sm"
      >
        <div className="space-y-6">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
            <div className="flex items-start gap-3">
              <i className="bi bi-exclamation-triangle text-red-600 mt-0.5"></i>
              <div>
                <p className="text-sm text-red-800 dark:text-red-300 font-medium">
                  Attention
                </p>
                <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                  La désactivation de 2FA rendra votre compte moins sécurisé.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Mot de passe actuel
            </label>
            <div className="relative">
              <input
                type={showDisablePassword ? 'text' : 'password'}
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
              <button
                type="button"
                onClick={() => setShowDisablePassword(!showDisablePassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <i className={`bi ${showDisablePassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Confirmez votre identité pour désactiver 2FA
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => {
                setShowDisable2FAModal(false);
                setDisablePassword('');
                setShowDisablePassword(false);
              }}
            >
              Annuler
            </Button>
            <Button 
              variant="danger" 
              className="flex-1"
              onClick={handleDisable2FA}
              loading={loading2FA}
              disabled={!disablePassword}
            >
              Désactiver 2FA
            </Button>
          </div>
        </div>
      </Modal>

      {/* Backup Codes Modal */}
      <Modal
        isOpen={showBackupCodes}
        onClose={() => setShowBackupCodes(false)}
        title="Codes de secours"
        size="sm"
      >
        <div className="space-y-4">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
            <div className="flex items-start gap-3">
              <i className="bi bi-exclamation-triangle text-yellow-600 mt-0.5"></i>
              <div>
                <p className="text-sm text-yellow-800 dark:text-yellow-300 font-medium">
                  Important
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                  Conservez ces codes en lieu sûr. Chaque code ne peut être utilisé qu'une seule fois.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {backupCodes.map((code, index) => (
              <code 
                key={index}
                className="p-2 bg-gray-100 dark:bg-gray-800 rounded text-center font-mono text-sm"
              >
                {code}
              </code>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              icon="bi-clipboard"
              onClick={copyBackupCodes}
            >
              Copier
            </Button>
            <Button 
              variant="secondary" 
              className="flex-1"
              onClick={() => setShowBackupCodes(false)}
            >
              J'ai sauvegardé mes codes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProfilePage;
