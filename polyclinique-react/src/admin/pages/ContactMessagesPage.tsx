import { useState, useEffect } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { useToast } from '../../components/common';

/**
 * Contact Message - messages from the contact form and quotation requests
 */
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  type: 'general' | 'quotation';
  status: 'unread' | 'read' | 'replied';
  submittedAt: string;
  repliedAt?: string;
}

// Mock data
const mockMessages: ContactMessage[] = [
  { id: '1', name: 'Jean Ndayisaba', email: 'jean@email.com', phone: '+257 79 111 222', subject: 'Demande de devis - Bilan complet', message: 'Bonjour, je souhaiterais obtenir un devis pour un bilan de santé complet incluant analyses de sang, échographie et consultation générale.', type: 'quotation', status: 'unread', submittedAt: '2026-01-29T10:30:00Z' },
  { id: '2', name: 'Sandrine Uwimana', email: 'sandrine@email.com', subject: 'Question sur les horaires', message: 'Bonjour, êtes-vous ouverts les jours fériés ? Merci pour votre réponse.', type: 'general', status: 'unread', submittedAt: '2026-01-29T08:15:00Z' },
  { id: '3', name: 'Patrick Nzeyimana', email: 'patrick@email.com', phone: '+257 79 333 444', subject: 'Demande de devis - Suivi grossesse', message: 'Ma femme est enceinte de 3 mois. Pouvez-vous me donner le coût du suivi complet de grossesse jusqu\'à l\'accouchement ?', type: 'quotation', status: 'read', submittedAt: '2026-01-28T14:00:00Z' },
  { id: '4', name: 'Alice Bizimana', email: 'alice@email.com', subject: 'Félicitations', message: 'Je voudrais remercier votre équipe pour l\'excellent service reçu lors de ma dernière consultation. Le Dr Habimana a été très professionnel.', type: 'general', status: 'replied', submittedAt: '2026-01-27T16:45:00Z', repliedAt: '2026-01-28T09:00:00Z' },
];

const ContactMessagesPage = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setMessages(mockMessages);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'default'; label: string }> = {
      unread: { variant: 'warning', label: 'Non lu' },
      read: { variant: 'info', label: 'Lu' },
      replied: { variant: 'success', label: 'Répondu' },
    };
    const { variant, label } = config[status] || { variant: 'default', label: status };
    return <Badge variant={variant} dot>{label}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    return type === 'quotation' 
      ? <Badge variant="secondary">💰 Devis</Badge>
      : <Badge variant="default">💬 Général</Badge>;
  };

  const columns: TableColumn<ContactMessage>[] = [
    {
      key: 'name',
      label: 'Expéditeur',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
            row.status === 'unread' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
          }`}>
            {row.name.charAt(0)}
          </div>
          <div>
            <p className={`font-medium ${row.status === 'unread' ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
              {row.name}
            </p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'subject',
      label: 'Sujet',
      sortable: true,
      render: (_, row) => (
        <div className="max-w-xs">
          <p className={`truncate ${row.status === 'unread' ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
            {row.subject}
          </p>
          <p className="text-xs text-gray-500 truncate">{row.message}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (_, row) => getTypeBadge(row.type),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => getStatusBadge(row.status),
    },
    {
      key: 'submittedAt',
      label: 'Reçu le',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-500">
          {new Date(value as string).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </span>
      ),
    },
  ];

  const filteredMessages = messages.filter(m => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (typeFilter !== 'all' && m.type !== typeFilter) return false;
    return true;
  });

  const handleViewMessage = (message: ContactMessage) => {
    setSelectedMessage(message);
    setReplyText('');
    setShowModal(true);
    // Mark as read
    if (message.status === 'unread') {
      setMessages(prev => prev.map(m => m.id === message.id ? { ...m, status: 'read' as const } : m));
    }
  };

  const toast = useToast();

  const handleReply = () => {
    if (!selectedMessage || !replyText.trim()) {
      toast.warning('Veuillez saisir une réponse');
      return;
    }
    // In production, this would send an email
    setMessages(prev => prev.map(m => 
      m.id === selectedMessage.id 
        ? { ...m, status: 'replied' as const, repliedAt: new Date().toISOString() } 
        : m
    ));
    toast.success('Réponse envoyée avec succès', { title: 'Message' });
    setShowModal(false);
    setSelectedMessage(null);
  };

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Messages & Demandes</h1>
          <p className="text-gray-500 mt-1">
            Messages du formulaire de contact et demandes de devis
          </p>
        </div>
        {unreadCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <i className="bi bi-envelope text-blue-600"></i>
            <span className="text-blue-700 dark:text-blue-400 font-medium">
              {unreadCount} message(s) non lu(s)
            </span>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex gap-2">
          <span className="text-sm text-gray-500 self-center">Statut:</span>
          {[
            { key: 'all', label: 'Tous' },
            { key: 'unread', label: 'Non lus' },
            { key: 'read', label: 'Lus' },
            { key: 'replied', label: 'Répondus' },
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
        <div className="flex gap-2">
          <span className="text-sm text-gray-500 self-center">Type:</span>
          {[
            { key: 'all', label: 'Tous' },
            { key: 'general', label: 'Général' },
            { key: 'quotation', label: 'Devis' },
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => setTypeFilter(filter.key)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                typeFilter === filter.key
                  ? 'bg-secondary text-white'
                  : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={filteredMessages}
        columns={columns}
        keyField="id"
        loading={loading}
        searchPlaceholder="Rechercher un message..."
        emptyMessage="Aucun message"
        onRowClick={handleViewMessage}
        actions={(row) => (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleViewMessage(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Voir le message"
            >
              <i className="bi bi-eye text-gray-500"></i>
            </button>
            <a
              href={`mailto:${row.email}?subject=Re: ${row.subject}`}
              onClick={(e) => e.stopPropagation()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Répondre par email"
            >
              <i className="bi bi-reply text-gray-500"></i>
            </a>
          </div>
        )}
      />

      {/* Message Detail Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedMessage(null); }}
        title="Message"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Fermer
            </Button>
            {selectedMessage?.status !== 'replied' && (
              <Button 
                variant="secondary" 
                onClick={handleReply}
                icon="bi-send"
              >
                Envoyer la réponse
              </Button>
            )}
          </>
        }
      >
        {selectedMessage && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {getTypeBadge(selectedMessage.type)}
                  {getStatusBadge(selectedMessage.status)}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedMessage.subject}
                </h3>
              </div>
            </div>

            {/* Sender Info */}
            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary font-bold text-lg">
                {selectedMessage.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">{selectedMessage.name}</p>
                <p className="text-sm text-gray-500">{selectedMessage.email}</p>
                {selectedMessage.phone && (
                  <p className="text-sm text-gray-500">{selectedMessage.phone}</p>
                )}
              </div>
              <div className="text-right text-sm text-gray-500">
                <p>Reçu le</p>
                <p className="font-medium">
                  {new Date(selectedMessage.submittedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}
                </p>
              </div>
            </div>

            {/* Message Content */}
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider">Message</label>
              <div className="mt-2 p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            {/* Reply Section */}
            {selectedMessage.status !== 'replied' ? (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Votre réponse</label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={5}
                  placeholder="Saisissez votre réponse..."
                  className="mt-2 w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
                />
                <p className="mt-2 text-xs text-gray-500">
                  <i className="bi bi-info-circle mr-1"></i>
                  La réponse sera envoyée à {selectedMessage.email}
                </p>
              </div>
            ) : (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <i className="bi bi-check-circle"></i>
                  <span>Répondu le {new Date(selectedMessage.repliedAt!).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ContactMessagesPage;
