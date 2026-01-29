import { useState, useEffect } from 'react';
import { Badge, Button, Modal } from '../components/ui';
import { Announcement } from '../../types';

/**
 * Announcements Management Page
 * Full CRUD for managing banner announcements displayed on the website
 * Data structure aligned with front-office Announcement type
 */

// Mock data aligned with mockData.ts
const mockAnnouncements: Announcement[] = [
  {
    id: '1',
    titleFr: 'Services d\'urgence 24/7',
    titleEn: '24/7 Emergency Services',
    contentFr: 'Notre service d\'urgence est disponible 24 heures sur 24, 7 jours sur 7 pour tous vos besoins médicaux urgents.',
    contentEn: 'Our emergency service is available 24 hours a day, 7 days a week for all your urgent medical needs.',
    type: 'info',
    icon: 'bi-hospital',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    active: true,
    dismissible: true,
    link: {
      url: '/contact',
      labelFr: 'Nous contacter',
      labelEn: 'Contact us',
    },
  },
  {
    id: '2',
    titleFr: 'Nouvelle maternité',
    titleEn: 'New Maternity Ward',
    contentFr: 'Notre nouvelle maternité est maintenant ouverte avec des équipements modernes et une équipe dédiée.',
    contentEn: 'Our new maternity ward is now open with modern equipment and a dedicated team.',
    type: 'success',
    icon: 'bi-balloon-heart',
    startDate: '2026-01-15',
    endDate: '2026-03-31',
    active: true,
    dismissible: true,
    link: {
      url: '/services',
      labelFr: 'En savoir plus',
      labelEn: 'Learn more',
    },
  },
  {
    id: '3',
    titleFr: 'Campagne de vaccination',
    titleEn: 'Vaccination Campaign',
    contentFr: 'Participez à notre campagne de vaccination gratuite ce samedi de 8h à 16h.',
    contentEn: 'Join our free vaccination campaign this Saturday from 8AM to 4PM.',
    type: 'warning',
    icon: 'bi-shield-check',
    startDate: '2026-02-01',
    endDate: '2026-02-15',
    active: false,
    dismissible: true,
  },
];

const typeConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  info: { label: 'Information', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  success: { label: 'Succès', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  warning: { label: 'Avertissement', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  urgent: { label: 'Urgent', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' },
};

const iconOptions = [
  'bi-info-circle', 'bi-megaphone', 'bi-bell', 'bi-hospital', 'bi-heart-pulse',
  'bi-calendar-event', 'bi-gift', 'bi-shield-check', 'bi-balloon-heart', 'bi-star',
  'bi-exclamation-triangle', 'bi-check-circle', 'bi-clock', 'bi-telephone',
];

const AnnouncementsManagementPage = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Announcement>>({
    titleFr: '',
    titleEn: '',
    contentFr: '',
    contentEn: '',
    type: 'info',
    icon: 'bi-info-circle',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    active: true,
    dismissible: true,
    link: undefined,
  });

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setAnnouncements(mockAnnouncements);
      setLoading(false);
    };
    fetchData();
  }, []);

  const isCurrentlyActive = (announcement: Announcement) => {
    if (!announcement.active) return false;
    const now = new Date();
    const start = new Date(announcement.startDate);
    const end = new Date(announcement.endDate);
    return now >= start && now <= end;
  };

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    setFormData({
      titleFr: '',
      titleEn: '',
      contentFr: '',
      contentEn: '',
      type: 'info',
      icon: 'bi-info-circle',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      active: true,
      dismissible: true,
      link: undefined,
    });
    setShowModal(true);
  };

  const openEditModal = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setFormData(announcement);
    setShowModal(true);
  };

  const handleSave = () => {
    const link = formData.link?.url
      ? formData.link
      : undefined;

    if (editingAnnouncement) {
      setAnnouncements(prev => prev.map(a =>
        a.id === editingAnnouncement.id ? { ...a, ...formData, link } as Announcement : a
      ));
    } else {
      const newAnnouncement: Announcement = {
        ...formData,
        id: Date.now().toString(),
        link,
      } as Announcement;
      setAnnouncements(prev => [...prev, newAnnouncement]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette annonce?')) {
      setAnnouncements(prev => prev.filter(a => a.id !== id));
    }
  };

  const toggleActive = (id: string) => {
    setAnnouncements(prev => prev.map(a =>
      a.id === id ? { ...a, active: !a.active } : a
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
      </div>
    );
  }

  const activeAnnouncements = announcements.filter(a => isCurrentlyActive(a));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Annonces</h1>
          <p className="text-gray-500 mt-1">Gérez les annonces affichées dans la bannière du site</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouvelle Annonce
        </Button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <div className="flex gap-3">
          <i className="bi bi-info-circle text-blue-500 text-xl"></i>
          <div>
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <strong>Note:</strong> Les annonces actives sont affichées dans la bannière en haut du site web.
              Une seule annonce peut être affichée à la fois (la plus récente active).
            </p>
          </div>
        </div>
      </div>

      {/* Active Now */}
      {activeAnnouncements.length > 0 && (
        <div className="bg-gradient-to-r from-secondary/10 to-primary/10 rounded-xl p-4 border border-secondary/20">
          <div className="flex items-center gap-2 mb-3">
            <i className="bi bi-broadcast text-secondary"></i>
            <span className="font-medium text-gray-900 dark:text-white">Actuellement affiché sur le site:</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeConfig[activeAnnouncements[0].type].bgColor}`}>
              <i className={`bi ${activeAnnouncements[0].icon} ${typeConfig[activeAnnouncements[0].type].color}`}></i>
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">{activeAnnouncements[0].titleFr}</p>
              <p className="text-sm text-gray-500 truncate">{activeAnnouncements[0].contentFr}</p>
            </div>
            <Badge variant="success" dot>En ligne</Badge>
          </div>
        </div>
      )}

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.map((announcement) => {
          const config = typeConfig[announcement.type];
          const isCurrent = isCurrentlyActive(announcement);

          return (
            <div
              key={announcement.id}
              className={`bg-white dark:bg-gray-900 rounded-xl border p-4 transition-all ${
                isCurrent
                  ? 'border-green-300 dark:border-green-800'
                  : announcement.active
                    ? 'border-gray-200 dark:border-gray-800'
                    : 'border-gray-200 dark:border-gray-800 opacity-60'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${config.bgColor}`}>
                  <i className={`bi ${announcement.icon} text-xl ${config.color}`}></i>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Badge variant="secondary" size="sm">{config.label}</Badge>
                    {isCurrent ? (
                      <Badge variant="success" size="sm" dot>En ligne</Badge>
                    ) : announcement.active ? (
                      <Badge variant="warning" size="sm">Programmée</Badge>
                    ) : (
                      <Badge variant="default" size="sm">Inactive</Badge>
                    )}
                    {announcement.dismissible && (
                      <span className="text-xs text-gray-400">
                        <i className="bi bi-x-circle mr-1"></i>Masquable
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-white">{announcement.titleFr}</h3>
                  <p className="text-sm text-gray-500 mt-1">{announcement.contentFr}</p>

                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <span>
                      <i className="bi bi-calendar mr-1"></i>
                      Du {new Date(announcement.startDate).toLocaleDateString('fr-FR')} au {new Date(announcement.endDate).toLocaleDateString('fr-FR')}
                    </span>
                    {announcement.link && (
                      <span>
                        <i className="bi bi-link-45deg mr-1"></i>
                        {announcement.link.labelFr}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleActive(announcement.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      announcement.active
                        ? 'hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-yellow-600'
                        : 'hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600'
                    }`}
                    title={announcement.active ? 'Désactiver' : 'Activer'}
                  >
                    <i className={`bi ${announcement.active ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                  </button>
                  <button
                    onClick={() => openEditModal(announcement)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                    title="Modifier"
                  >
                    <i className="bi bi-pencil text-gray-500"></i>
                  </button>
                  <button
                    onClick={() => handleDelete(announcement.id)}
                    className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                    title="Supprimer"
                  >
                    <i className="bi bi-trash text-red-500"></i>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {announcements.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <i className="bi bi-megaphone text-4xl text-gray-300 mb-3"></i>
          <p className="text-gray-500">Aucune annonce créée</p>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingAnnouncement ? 'Modifier l\'Annonce' : 'Nouvelle Annonce'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingAnnouncement ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Titles */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Titre (Français) *
              </label>
              <input
                type="text"
                value={formData.titleFr || ''}
                onChange={(e) => setFormData({ ...formData, titleFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                placeholder="Services d'urgence 24/7"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title (English)
              </label>
              <input
                type="text"
                value={formData.titleEn || ''}
                onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Contents */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Contenu (Français) *
              </label>
              <textarea
                rows={3}
                value={formData.contentFr || ''}
                onChange={(e) => setFormData({ ...formData, contentFr: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Content (English)
              </label>
              <textarea
                rows={3}
                value={formData.contentEn || ''}
                onChange={(e) => setFormData({ ...formData, contentEn: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Type & Icon */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type
              </label>
              <select
                value={formData.type || 'info'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as Announcement['type'] })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(typeConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Icône
              </label>
              <div className="flex gap-2 flex-wrap p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 max-h-24 overflow-y-auto">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      formData.icon === icon
                        ? 'bg-secondary text-white'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <i className={`bi ${icon}`}></i>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date de début *
              </label>
              <input
                type="date"
                value={formData.startDate || ''}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date de fin *
              </label>
              <input
                type="date"
                value={formData.endDate || ''}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          {/* Link */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Lien (optionnel)</p>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">URL</label>
                <input
                  type="text"
                  value={formData.link?.url || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    link: { ...formData.link, url: e.target.value, labelFr: formData.link?.labelFr || '', labelEn: formData.link?.labelEn }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="/contact"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Label (FR)</label>
                <input
                  type="text"
                  value={formData.link?.labelFr || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    link: { ...formData.link, labelFr: e.target.value, url: formData.link?.url || '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="En savoir plus"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Label (EN)</label>
                <input
                  type="text"
                  value={formData.link?.labelEn || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    link: { ...formData.link, labelEn: e.target.value, url: formData.link?.url || '', labelFr: formData.link?.labelFr || '' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-sm"
                  placeholder="Learn more"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.active !== false}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.dismissible !== false}
                onChange={(e) => setFormData({ ...formData, dismissible: e.target.checked })}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Masquable par l'utilisateur</span>
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AnnouncementsManagementPage;
