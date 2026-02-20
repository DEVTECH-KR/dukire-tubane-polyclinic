import { useState, useEffect, useCallback, useMemo } from 'react';
import { DataTable, Badge, Button, Modal } from '../components/ui';
import { TableColumn } from '../../types/admin';
import { useToast, useConfirm } from '../../components/common';
import { adminMessageService, ContactMessage, MessageStats } from '../../services/admin';
import { useApiError } from '../../hooks/useApiError';

/**
 * Contact Messages Management Page
 * Inbox for contact form messages and quotation requests
 */

// Status configuration
const statusConfig: Record<string, { variant: 'success' | 'warning' | 'info' | 'default'; label: string }> = {
  unread: { variant: 'warning', label: 'Non lu' },
  read: { variant: 'info', label: 'Lu' },
  replied: { variant: 'success', label: 'Répondu' },
};

// Type configuration
const typeConfig: Record<string, { label: string; icon: string }> = {
  general: { label: 'Général', icon: '💬' },
  quotation: { label: 'Devis', icon: '💰' },
};

const ContactMessagesPage = () => {
  // Data state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState<MessageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // UI state
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [replyText, setReplyText] = useState('');

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination state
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

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminMessageService.getAll({
        page: pagination.page,
        pageSize: pagination.pageSize,
        status: statusFilter !== 'all' ? statusFilter as 'unread' | 'read' | 'replied' : undefined,
        type: typeFilter !== 'all' ? typeFilter as 'general' | 'quotation' : undefined,
        search: searchQuery || undefined,
      });
      // Map createdAt to submittedAt for frontend compatibility
      const mappedMessages = (response.items || []).map(m => ({
        ...m,
        submittedAt: m.createdAt,
      }));
      setMessages(mappedMessages);
      setPagination(prev => ({
        ...prev,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      }));
    } catch (error) {
      handleError(error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, statusFilter, typeFilter, searchQuery, handleError]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const data = await adminMessageService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Fetch messages when filters change
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Reset page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [statusFilter, typeFilter, searchQuery]);

  // Table columns
  const columns: TableColumn<ContactMessage>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Expéditeur',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
            row.status === 'unread' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
          }`}>
            {row.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className={`font-medium truncate ${row.status === 'unread' ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
              {row.name}
            </p>
            <p className="text-xs text-gray-500 truncate">{row.email}</p>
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
      render: (_, row) => {
        const config = typeConfig[row.type] || { label: row.type, icon: '📧' };
        return (
          <Badge variant={row.type === 'quotation' ? 'secondary' : 'default'}>
            {config.icon} {config.label}
          </Badge>
        );
      },
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (_, row) => {
        const config = statusConfig[row.status] || { variant: 'default' as const, label: row.status };
        return <Badge variant={config.variant} dot>{config.label}</Badge>;
      },
    },
    {
      key: 'createdAt',
      label: 'Reçu le',
      sortable: true,
      render: (_, row) => (
        <span className="text-sm text-gray-500">
          {new Date(row.createdAt).toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'short', 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </span>
      ),
    },
  ], []);

  // View message handler
  const handleViewMessage = async (message: ContactMessage) => {
    setSelectedMessage(message);
    setReplyText('');
    setShowModal(true);

    // Mark as read via API if unread
    if (message.status === 'unread') {
      try {
        await adminMessageService.getById(message.id); // This marks as read
        // Update local state
        setMessages(prev => prev.map(m => 
          m.id === message.id ? { ...m, status: 'read' as const } : m
        ));
        // Update stats
        if (stats) {
          setStats({ ...stats, unread: Math.max(0, stats.unread - 1) });
        }
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  // Reply handler
  const handleReply = async () => {
    if (!selectedMessage || !replyText.trim()) {
      toast.warning('Veuillez saisir une réponse');
      return;
    }

    setSending(true);
    try {
      await adminMessageService.reply(selectedMessage.id, { reply: replyText });
      
      // Update local state
      setMessages(prev => prev.map(m => 
        m.id === selectedMessage.id 
          ? { ...m, status: 'replied' as const, reply: replyText, repliedAt: new Date().toISOString() } 
          : m
      ));
      
      // Update stats
      if (stats) {
        setStats({ ...stats, replied: stats.replied + 1 });
      }

      toast.success('Réponse envoyée avec succès! Un email a été envoyé à l\'expéditeur.', { title: 'Message' });
      setShowModal(false);
      setSelectedMessage(null);
      // Refresh sidebar counts
      window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
    } catch (error) {
      handleError(error);
    } finally {
      setSending(false);
    }
  };

  // Delete handler
  const handleDelete = async (message: ContactMessage) => {
    const confirmed = await confirm({
      title: 'Supprimer le message',
      message: `Êtes-vous sûr de vouloir supprimer le message de "${message.name}"? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });

    if (confirmed) {
      setActionLoading(message.id);
      try {
        await adminMessageService.delete(message.id);
        toast.success('Message supprimé avec succès');
        fetchMessages();
        fetchStats();
        // Refresh sidebar counts
        window.dispatchEvent(new CustomEvent('admin:refresh-counts'));
      } catch (error) {
        handleError(error);
      } finally {
        setActionLoading(null);
      }
    }
  };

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
        {stats && stats.unread > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <i className="bi bi-envelope text-blue-600"></i>
            <span className="text-blue-700 dark:text-blue-400 font-medium">
              {stats.unread} message(s) non lu(s)
            </span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-envelope text-blue-600"></i>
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
                <i className="bi bi-envelope-exclamation text-yellow-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.unread}</p>
                <p className="text-xs text-gray-500">Non lus</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-envelope-open text-purple-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.read || 0}</p>
                <p className="text-xs text-gray-500">Lus</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <i className="bi bi-reply text-green-600"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.replied}</p>
                <p className="text-xs text-gray-500">Répondus</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        {/* Status Filter */}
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

        {/* Type Filter */}
        <div className="flex gap-2">
          <span className="text-sm text-gray-500 self-center">Type:</span>
          {[
            { key: 'all', label: 'Tous' },
            { key: 'general', label: '💬 Général' },
            { key: 'quotation', label: '💰 Devis' },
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

        {/* Search Input */}
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom, email, sujet..."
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
        data={messages}
        columns={columns}
        keyField="id"
        loading={loading}
        emptyMessage="Aucun message"
        onRowClick={handleViewMessage}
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
              onClick={(e) => { e.stopPropagation(); handleViewMessage(row); }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Voir le message"
            >
              <i className="bi bi-eye text-gray-500"></i>
            </button>
            <a
              href={`mailto:${row.email}?subject=Re: ${encodeURIComponent(row.subject)}`}
              onClick={(e) => e.stopPropagation()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Répondre par email externe"
            >
              <i className="bi bi-envelope text-gray-500"></i>
            </a>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(row); }}
              disabled={actionLoading === row.id}
              className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Supprimer"
            >
              <i className="bi bi-trash text-red-500"></i>
            </button>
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
                loading={sending}
                disabled={sending || !replyText.trim()}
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
                  <Badge variant={selectedMessage.type === 'quotation' ? 'secondary' : 'default'}>
                    {typeConfig[selectedMessage.type]?.icon} {typeConfig[selectedMessage.type]?.label}
                  </Badge>
                  <Badge variant={statusConfig[selectedMessage.status]?.variant || 'default'} dot>
                    {statusConfig[selectedMessage.status]?.label}
                  </Badge>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedMessage.subject}
                </h3>
              </div>
            </div>

            {/* Sender Info */}
            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary font-bold text-lg">
                {selectedMessage.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white">{selectedMessage.name}</p>
                <p className="text-sm text-gray-500 truncate">{selectedMessage.email}</p>
                {selectedMessage.phone && (
                  <p className="text-sm text-gray-500">{selectedMessage.phone}</p>
                )}
              </div>
              <div className="text-right text-sm text-gray-500">
                <p>Reçu le</p>
                <p className="font-medium">
                  {new Date(selectedMessage.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}
                </p>
                <p className="text-xs">
                  {new Date(selectedMessage.createdAt).toLocaleTimeString('fr-FR', { timeStyle: 'short' })}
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

            {/* Previous Reply (if exists) */}
            {selectedMessage.reply && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Votre réponse précédente</label>
                <div className="mt-2 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {selectedMessage.reply}
                  </p>
                  {selectedMessage.repliedAt && (
                    <p className="mt-3 text-xs text-green-600 dark:text-green-400">
                      <i className="bi bi-check-circle mr-1"></i>
                      Répondu le {new Date(selectedMessage.repliedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Reply Section */}
            {selectedMessage.status !== 'replied' ? (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider">Votre réponse</label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={5}
                  placeholder="Saisissez votre réponse..."
                  className="mt-2 w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                />
                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <i className="bi bi-info-circle"></i>
                  <span>La réponse sera envoyée par email à <strong>{selectedMessage.email}</strong></span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <i className="bi bi-check-circle-fill"></i>
                  <span className="font-medium">Ce message a déjà reçu une réponse</span>
                </div>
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

export default ContactMessagesPage;
