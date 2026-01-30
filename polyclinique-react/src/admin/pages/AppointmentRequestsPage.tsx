import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { useToast } from '../../components/common';

/**
 * Appointment Request - simplified for lead generation
 * These are requests from the website form that need to be validated
 * and transferred to the clinic's internal system
 */
interface AppointmentRequest {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  preferredDate: string;
  preferredTime: string;
  department: string;
  reason: string;
  isFirstVisit: boolean;
  status: 'pending' | 'validated' | 'rejected';
  notes?: string;
  submittedAt: string;
  processedAt?: string;
}

// Mock data
const mockRequests: AppointmentRequest[] = [
  { id: '1', patientName: 'Marie Nshimirimana', patientEmail: 'marie@email.com', patientPhone: '+257 79 123 456', preferredDate: '2026-02-01', preferredTime: 'Matin', department: 'Consultation', reason: 'Contrôle annuel', isFirstVisit: false, status: 'pending', submittedAt: '2026-01-29T08:30:00Z' },
  { id: '2', patientName: 'Pierre Niyongabo', patientEmail: 'pierre@email.com', patientPhone: '+257 79 456 789', preferredDate: '2026-02-02', preferredTime: 'Après-midi', department: 'Maternité', reason: 'Première consultation prénatale', isFirstVisit: true, status: 'pending', submittedAt: '2026-01-28T14:15:00Z' },
  { id: '3', patientName: 'Jeanne Mukiza', patientEmail: 'jeanne@email.com', patientPhone: '+257 79 789 123', preferredDate: '2026-01-31', preferredTime: 'Matin', department: 'Consultation', reason: 'Suivi diabète', isFirstVisit: false, status: 'validated', submittedAt: '2026-01-27T10:00:00Z', processedAt: '2026-01-27T15:30:00Z' },
  { id: '4', patientName: 'Claude Nduwayo', patientEmail: 'claude@email.com', patientPhone: '+257 79 321 654', preferredDate: '2026-02-03', preferredTime: 'Matin', department: 'Petite Chirurgie', reason: 'Consultation pour intervention', isFirstVisit: true, status: 'pending', submittedAt: '2026-01-29T09:45:00Z' },
  { id: '5', patientName: 'Fabrice Bizimana', patientEmail: 'fabrice@email.com', patientPhone: '+257 79 654 987', preferredDate: '2026-01-30', preferredTime: 'Après-midi', department: 'Laboratoire', reason: 'Analyses de sang', isFirstVisit: false, status: 'rejected', notes: 'Patient doit d\'abord consulter', submittedAt: '2026-01-26T11:20:00Z', processedAt: '2026-01-26T16:00:00Z' },
];

const AppointmentRequestsPage = () => {
  const [requests, setRequests] = useState<AppointmentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<AppointmentRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [processingNote, setProcessingNote] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setRequests(mockRequests);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'danger'; label: string }> = {
      pending: { variant: 'warning', label: 'En attente' },
      validated: { variant: 'success', label: 'Validé' },
      rejected: { variant: 'danger', label: 'Rejeté' },
    };
    const { variant, label } = config[status] || { variant: 'warning', label: status };
    return <Badge variant={variant} dot>{label}</Badge>;
  };

  const columns: TableColumn<AppointmentRequest>[] = [
    {
      key: 'patientName',
      label: 'Patient',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center text-secondary font-semibold">
            {row.patientName.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{row.patientName}</p>
            <p className="text-xs text-gray-500">{row.patientPhone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      label: 'Service',
      sortable: true,
      render: (value) => <Badge variant="secondary">{value as string}</Badge>,
    },
    {
      key: 'preferredDate',
      label: 'Date souhaitée',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{new Date(row.preferredDate).toLocaleDateString('fr-FR')}</p>
          <p className="text-xs text-gray-500">{row.preferredTime}</p>
        </div>
      ),
    },
    {
      key: 'isFirstVisit',
      label: 'Type',
      render: (_, row) => (
        <span className="text-sm">
          {row.isFirstVisit ? '🆕 Nouveau patient' : 'Patient existant'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => getStatusBadge(row.status),
    },
    {
      key: 'submittedAt',
      label: 'Soumis le',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-500">
          {new Date(value as string).toLocaleDateString('fr-FR')}
        </span>
      ),
    },
  ];

  const filteredRequests = statusFilter === 'all' 
    ? requests 
    : requests.filter(r => r.status === statusFilter);

  const handleViewDetails = (request: AppointmentRequest) => {
    setSelectedRequest(request);
    setProcessingNote('');
    setShowModal(true);
  };

  const toast = useToast();

  const handleValidate = () => {
    if (!selectedRequest) return;
    setRequests(prev =>
      prev.map(r => r.id === selectedRequest.id 
        ? { ...r, status: 'validated' as const, processedAt: new Date().toISOString(), notes: processingNote }
        : r
      )
    );
    toast.success('Demande validée avec succès', { title: 'Rendez-vous' });
    setShowModal(false);
    setSelectedRequest(null);
  };

  const handleReject = () => {
    if (!selectedRequest || !processingNote.trim()) {
      toast.warning('Veuillez indiquer une raison du rejet');
      return;
    }
    setRequests(prev =>
      prev.map(r => r.id === selectedRequest.id 
        ? { ...r, status: 'rejected' as const, processedAt: new Date().toISOString(), notes: processingNote }
        : r
      )
    );
    toast.info('Demande rejetée', { title: 'Rendez-vous' });
    setShowModal(false);
    setSelectedRequest(null);
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Demandes de Rendez-vous</h1>
          <p className="text-gray-500 mt-1">
            Validez les demandes pour les transférer à votre système interne
          </p>
        </div>
        {pendingCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <i className="bi bi-exclamation-triangle text-yellow-600"></i>
            <span className="text-yellow-700 dark:text-yellow-400 font-medium">
              {pendingCount} demande(s) en attente
            </span>
          </div>
        )}
      </div>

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

      {/* Status Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'all', label: 'Toutes', count: requests.length },
          { key: 'pending', label: 'En attente', count: requests.filter(r => r.status === 'pending').length },
          { key: 'validated', label: 'Validées', count: requests.filter(r => r.status === 'validated').length },
          { key: 'rejected', label: 'Rejetées', count: requests.filter(r => r.status === 'rejected').length },
        ].map((filter) => (
          <button
            key={filter.key}
            onClick={() => setStatusFilter(filter.key)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              statusFilter === filter.key
                ? 'bg-secondary text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {filter.label} ({filter.count})
          </button>
        ))}
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredRequests}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un patient..."
        emptyMessage="Aucune demande de rendez-vous"
        onRowClick={handleViewDetails}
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
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedRequest(row); handleValidate(); }}
                  className="p-2 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                  title="Valider"
                >
                  <i className="bi bi-check-lg text-green-500"></i>
                </button>
              </>
            )}
          </div>
        )}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedRequest(null); }}
        title="Détails de la demande"
        size="lg"
        footer={
          selectedRequest?.status === 'pending' ? (
            <>
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Fermer
              </Button>
              <Button variant="danger" onClick={handleReject}>
                <i className="bi bi-x-lg mr-2"></i>
                Rejeter
              </Button>
              <Button variant="success" onClick={handleValidate}>
                <i className="bi bi-check-lg mr-2"></i>
                Valider
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Fermer
            </Button>
          )
        }
      >
        {selectedRequest && (
          <div className="space-y-6">
            {/* Patient Info */}
            <div className="flex items-center gap-4 pb-4 border-b">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center text-secondary text-2xl font-bold">
                {selectedRequest.patientName.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedRequest.patientName}
                </h3>
                <p className="text-gray-500">{selectedRequest.patientEmail}</p>
                <p className="text-gray-500">{selectedRequest.patientPhone}</p>
              </div>
              <div>
                {getStatusBadge(selectedRequest.status)}
              </div>
            </div>

            {/* Request Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Service demandé</label>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedRequest.department}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Date souhaitée</label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(selectedRequest.preferredDate).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Créneau préféré</label>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedRequest.preferredTime}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Type de patient</label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedRequest.isFirstVisit ? '🆕 Nouveau patient' : 'Patient existant'}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Soumis le</label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(selectedRequest.submittedAt).toLocaleDateString('fr-FR', { dateStyle: 'full' })}
                  </p>
                </div>
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider">Motif de consultation</label>
              <p className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300">
                {selectedRequest.reason}
              </p>
            </div>

            {/* Notes (for processed requests) */}
            {selectedRequest.notes && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Notes de traitement</label>
                <p className="mt-1 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-gray-700 dark:text-gray-300">
                  {selectedRequest.notes}
                </p>
              </div>
            )}

            {/* Processing Note (for pending) */}
            {selectedRequest.status === 'pending' && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Note (optionnel pour validation, obligatoire pour rejet)</label>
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
    </div>
  );
};

export default AppointmentRequestsPage;
