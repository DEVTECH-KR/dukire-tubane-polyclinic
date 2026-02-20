import { useState, useEffect, useCallback } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { useToast, useConfirm } from '../../components/common';
import { 
  adminAppointmentService, 
  AdminAppointment, 
  AppointmentStats,
  AppointmentStatus,
} from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * Appointment Requests Management Page
 * Manage appointment requests from the website
 */

// Status configuration
const statusConfig: Record<AppointmentStatus, { 
  label: string; 
  variant: 'success' | 'warning' | 'danger' | 'info' | 'default';
  icon: string;
}> = {
  pending: { label: 'En attente', variant: 'warning', icon: 'bi-clock' },
  validated: { label: 'Validé', variant: 'success', icon: 'bi-check-circle' },
  rejected: { label: 'Rejeté', variant: 'danger', icon: 'bi-x-circle' },
  completed: { label: 'Terminé', variant: 'info', icon: 'bi-check-all' },
  cancelled: { label: 'Annulé', variant: 'default', icon: 'bi-slash-circle' },
};

const AppointmentRequestsPage = () => {
  // Data state
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [stats, setStats] = useState<AppointmentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  // Modal state
  const [selectedAppointment, setSelectedAppointment] = useState<AdminAppointment | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [processingNote, setProcessingNote] = useState('');
  
  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  });

  // Hooks
  const { handleError } = useApiError();
  const toast = useToast();
  const { confirm, ConfirmDialogComponent } = useConfirm();

  // Fetch appointments
  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminAppointmentService.getAll({
        page: pagination.page,
        pageSize: pagination.pageSize,
        status: statusFilter !== 'all' ? statusFilter as AppointmentStatus : undefined,
        search: searchQuery || undefined,
      });
      setAppointments(response.items || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, statusFilter, searchQuery, handleError]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const data = await adminAppointmentService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // Effects
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [statusFilter, searchQuery]);

  // Handlers
  const handleViewDetails = (appointment: AdminAppointment) => {
    setSelectedAppointment(appointment);
    setProcessingNote('');
    setShowDetailModal(true);
  };

  const handleValidate = async (appointment?: AdminAppointment) => {
    const apt = appointment || selectedAppointment;
    if (!apt) return;

    setProcessing(true);
    try {
      await adminAppointmentService.validate(apt.id, { notes: processingNote || undefined });
      toast.success('Rendez-vous validé avec succès');
      setShowDetailModal(false);
      setSelectedAppointment(null);
      fetchAppointments();
      fetchStats();
      // Refresh sidebar counts
      window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
    } catch (error) {
      handleError(error);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedAppointment) return;
    
    if (!processingNote.trim()) {
      toast.warning('Veuillez indiquer une raison du rejet');
      return;
    }

    setProcessing(true);
    try {
      await adminAppointmentService.reject(selectedAppointment.id, { reason: processingNote });
      toast.info('Rendez-vous rejeté');
      setShowDetailModal(false);
      setSelectedAppointment(null);
      fetchAppointments();
      fetchStats();
      // Refresh sidebar counts
      window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
    } catch (error) {
      handleError(error);
    } finally {
      setProcessing(false);
    }
  };

  const handleComplete = async (appointment: AdminAppointment) => {
    const confirmed = await confirm({
      title: 'Marquer comme terminé',
      message: `Voulez-vous marquer ce rendez-vous comme terminé ?`,
      confirmLabel: 'Confirmer',
      variant: 'info',
    });

    if (confirmed) {
      try {
        await adminAppointmentService.complete(appointment.id);
        toast.success('Rendez-vous marqué comme terminé');
        fetchAppointments();
        fetchStats();
      } catch (error) {
        handleError(error);
      }
    }
  };

  const handleCancel = async (appointment: AdminAppointment) => {
    const confirmed = await confirm({
      title: 'Annuler le rendez-vous',
      message: `Êtes-vous sûr de vouloir annuler ce rendez-vous ?`,
      confirmLabel: 'Annuler le RDV',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await adminAppointmentService.cancel(appointment.id);
        toast.info('Rendez-vous annulé');
        fetchAppointments();
        fetchStats();
        // Refresh sidebar counts
        window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
      } catch (error) {
        handleError(error);
      }
    }
  };

  const handleDelete = async (appointment: AdminAppointment) => {
    const confirmed = await confirm({
      title: 'Supprimer le rendez-vous',
      message: `Êtes-vous sûr de vouloir supprimer définitivement ce rendez-vous ?`,
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await adminAppointmentService.delete(appointment.id);
        toast.success('Rendez-vous supprimé');
        fetchAppointments();
        fetchStats();
      } catch (error) {
        handleError(error);
      }
    }
  };

  // Get status badge
  const getStatusBadge = (status: AppointmentStatus) => {
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge variant={config.variant} dot>
        {config.label}
      </Badge>
    );
  };

  // Format date
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Table columns
  const columns: TableColumn<AdminAppointment>[] = [
    {
      key: 'patientName',
      label: 'Patient',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center text-secondary font-semibold">
            {row.patientName?.charAt(0) || '?'}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{row.patientName}</p>
            <p className="text-xs text-gray-500">{row.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      label: 'Service',
      sortable: true,
      render: (_, row) => (
        <span className="text-sm">
          {row.department?.nameFr || 'Non spécifié'}
        </span>
      ),
    },
    {
      key: 'date',
      label: 'Date souhaitée',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{formatDate(row.date)}</p>
          {row.time && <p className="text-xs text-gray-500">{row.time}</p>}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => getStatusBadge(row.status),
    },
    {
      key: 'createdAt',
      label: 'Soumis le',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-500">
          {formatDate(value as string)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Demandes de Rendez-vous</h1>
          <p className="text-gray-500 mt-1">
            Gérez les demandes de rendez-vous soumises via le site web
          </p>
        </div>
        {stats && stats.pending > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <i className="bi bi-exclamation-triangle text-yellow-600"></i>
            <span className="text-yellow-700 dark:text-yellow-400 font-medium">
              {stats.pending} demande(s) en attente
            </span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-calendar-check text-blue-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-clock text-yellow-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pending}</p>
                <p className="text-xs text-gray-500">En attente</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-check-circle text-green-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.validated}</p>
                <p className="text-xs text-gray-500">Validés</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-check-all text-cyan-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completed}</p>
                <p className="text-xs text-gray-500">Terminés</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-calendar-day text-purple-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.today}</p>
                <p className="text-xs text-gray-500">Aujourd'hui</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-calendar-week text-indigo-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.thisWeek}</p>
                <p className="text-xs text-gray-500">Cette semaine</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <div className="flex gap-3">
          <i className="bi bi-info-circle text-blue-500 text-xl"></i>
          <div>
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <strong>Note:</strong> Ces demandes proviennent du formulaire de prise de rendez-vous sur le site web. 
              Une fois validées, elles doivent être enregistrées dans votre système interne de gestion des patients.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Status Filters */}
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'all', label: 'Toutes' },
            { key: 'pending', label: 'En attente' },
            { key: 'validated', label: 'Validées' },
            { key: 'completed', label: 'Terminées' },
            { key: 'rejected', label: 'Rejetées' },
            { key: 'cancelled', label: 'Annulées' },
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => setStatusFilter(filter.key)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                statusFilter === filter.key
                  ? 'bg-secondary text-white'
                  : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom, email, téléphone..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={appointments}
        columns={columns}
        keyField="id"
        loading={loading}
        emptyMessage="Aucune demande de rendez-vous"
        onRowClick={handleViewDetails}
        pagination={{
          currentPage: pagination.page,
          totalPages: pagination.totalPages,
          totalItems: pagination.total,
          itemsPerPage: pagination.pageSize,
        }}
        onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleViewDetails(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Voir les détails"
            >
              <i className="bi bi-eye text-gray-500"></i>
            </button>
            
            {row.status === 'pending' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleValidate(row); }}
                className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                title="Valider"
              >
                <i className="bi bi-check-lg text-green-500"></i>
              </button>
            )}
            
            {row.status === 'validated' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleComplete(row); }}
                className="p-2 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 rounded-lg transition-colors"
                title="Marquer comme terminé"
              >
                <i className="bi bi-check-all text-cyan-500"></i>
              </button>
            )}
            
            {(row.status === 'pending' || row.status === 'validated') && (
              <button
                onClick={(e) => { e.stopPropagation(); handleCancel(row); }}
                className="p-2 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors"
                title="Annuler"
              >
                <i className="bi bi-x-circle text-orange-500"></i>
              </button>
            )}
            
            {(row.status === 'rejected' || row.status === 'cancelled' || row.status === 'completed') && (
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(row); }}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Supprimer"
              >
                <i className="bi bi-trash text-red-500"></i>
              </button>
            )}
          </div>
        )}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedAppointment(null); }}
        title="Détails de la demande"
        size="lg"
        footer={
          selectedAppointment?.status === 'pending' ? (
            <>
              <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                Fermer
              </Button>
              <Button variant="danger" onClick={handleReject} loading={processing}>
                <i className="bi bi-x-lg mr-2"></i>
                Rejeter
              </Button>
              <Button variant="success" onClick={() => handleValidate()} loading={processing}>
                <i className="bi bi-check-lg mr-2"></i>
                Valider
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setShowDetailModal(false)}>
              Fermer
            </Button>
          )
        }
      >
        {selectedAppointment && (
          <div className="space-y-6">
            {/* Patient Info */}
            <div className="flex items-center gap-4 pb-4 border-b">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center text-secondary text-2xl font-bold">
                {selectedAppointment.patientName?.charAt(0) || '?'}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedAppointment.patientName}
                </h3>
                <p className="text-gray-500">{selectedAppointment.email}</p>
                <p className="text-gray-500">{selectedAppointment.phone}</p>
              </div>
              <div>
                {getStatusBadge(selectedAppointment.status)}
              </div>
            </div>

            {/* Request Details */}
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Service demandé</label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedAppointment.department?.nameFr || 'Non spécifié'}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Date souhaitée</label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(selectedAppointment.date).toLocaleDateString('fr-FR', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                {selectedAppointment.time && (
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Créneau préféré</label>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedAppointment.time}</p>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                {selectedAppointment.doctor && (
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Médecin</label>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Dr. {selectedAppointment.doctor.name}
                      {selectedAppointment.doctor.specialtyFr && (
                        <span className="text-sm text-gray-500 ml-2">
                          ({selectedAppointment.doctor.specialtyFr})
                        </span>
                      )}
                    </p>
                  </div>
                )}
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Soumis le</label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(selectedAppointment.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'full' })}
                  </p>
                </div>
                {selectedAppointment.processedAt && (
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Traité le</label>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {new Date(selectedAppointment.processedAt).toLocaleDateString('fr-FR', { dateStyle: 'full' })}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Message */}
            {selectedAppointment.message && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Motif de consultation</label>
                <p className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300">
                  {selectedAppointment.message}
                </p>
              </div>
            )}

            {/* Notes (for processed requests) */}
            {selectedAppointment.notes && selectedAppointment.status !== 'pending' && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Notes de traitement</label>
                <p className="mt-1 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-gray-700 dark:text-gray-300">
                  {selectedAppointment.notes}
                </p>
              </div>
            )}

            {/* Processing Note (for pending) */}
            {selectedAppointment.status === 'pending' && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Note (optionnel pour validation, obligatoire pour rejet)
                </label>
                <textarea
                  value={processingNote}
                  onChange={(e) => setProcessingNote(e.target.value)}
                  rows={3}
                  placeholder="Ajoutez une note..."
                  className="mt-1 w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirm Dialog */}
      {ConfirmDialogComponent}
    </div>
  );
};

export default AppointmentRequestsPage;
