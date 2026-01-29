import { useState, useEffect } from 'react';
import { Badge, Button, Modal } from '../components/ui';
import { FAQ, FAQCategory } from '../../types';

/**
 * FAQ Management Page
 * Full CRUD for managing frequently asked questions
 * Data structure aligned with front-office FAQ type
 */

// Mock data aligned with mockData.ts
const mockFAQs: FAQ[] = [
  {
    id: '1',
    question: 'What are your operating hours?',
    questionFr: 'Quels sont vos horaires d\'ouverture?',
    answer: 'We are open Monday to Friday from 7AM to 8PM, Saturday 7AM to 6PM, and Sunday 8AM to 4PM.',
    answerFr: 'Nous sommes ouverts du lundi au vendredi de 7h à 20h, samedi de 7h à 18h, et dimanche de 8h à 16h.',
    category: 'general',
    isActive: true,
    order: 1,
  },
  {
    id: '2',
    question: 'How can I book an appointment?',
    questionFr: 'Comment puis-je prendre rendez-vous?',
    answer: 'You can book an appointment through our website, by phone, or by visiting our reception.',
    answerFr: 'Vous pouvez prendre rendez-vous via notre site web, par téléphone, ou en vous rendant à notre accueil.',
    category: 'appointments',
    isActive: true,
    order: 2,
  },
  {
    id: '3',
    question: 'What services do you offer?',
    questionFr: 'Quels services proposez-vous?',
    answer: 'We offer general consultation, maternity care, minor surgery, laboratory services, and more.',
    answerFr: 'Nous proposons la consultation générale, les soins maternels, la petite chirurgie, les services de laboratoire, et plus encore.',
    category: 'services',
    isActive: true,
    order: 3,
  },
  {
    id: '4',
    question: 'Do you accept health insurance?',
    questionFr: 'Acceptez-vous les assurances santé?',
    answer: 'Yes, we work with most major health insurance providers. Please contact us to verify your coverage.',
    answerFr: 'Oui, nous travaillons avec la plupart des grandes compagnies d\'assurance santé. Contactez-nous pour vérifier votre couverture.',
    category: 'insurance',
    isActive: true,
    order: 4,
  },
  {
    id: '5',
    question: 'Is emergency service available 24/7?',
    questionFr: 'Le service d\'urgence est-il disponible 24h/24?',
    answer: 'Yes, our emergency services are available 24 hours a day, 7 days a week.',
    answerFr: 'Oui, nos services d\'urgence sont disponibles 24 heures sur 24, 7 jours sur 7.',
    category: 'emergency',
    isActive: true,
    order: 5,
  },
];

const categoryLabels: Record<FAQCategory, string> = {
  'general': 'Général',
  'appointments': 'Rendez-vous',
  'services': 'Services',
  'insurance': 'Assurance',
  'emergency': 'Urgences',
  'visiting': 'Visites',
};

const FAQManagementPage = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<FAQ>>({
    question: '',
    questionFr: '',
    answer: '',
    answerFr: '',
    category: 'general',
    isActive: true,
    order: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setFaqs(mockFAQs);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredFAQs = categoryFilter === 'all'
    ? faqs
    : faqs.filter(faq => faq.category === categoryFilter);

  const sortedFAQs = [...filteredFAQs].sort((a, b) => (a.order || 0) - (b.order || 0));

  const openCreateModal = () => {
    setEditingFAQ(null);
    setFormData({
      question: '',
      questionFr: '',
      answer: '',
      answerFr: '',
      category: 'general',
      isActive: true,
      order: faqs.length + 1,
    });
    setShowModal(true);
  };

  const openEditModal = (faq: FAQ) => {
    setEditingFAQ(faq);
    setFormData(faq);
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingFAQ) {
      setFaqs(prev => prev.map(f =>
        f.id === editingFAQ.id ? { ...f, ...formData } as FAQ : f
      ));
    } else {
      const newFAQ: FAQ = {
        ...formData,
        id: Date.now().toString(),
      } as FAQ;
      setFaqs(prev => [...prev, newFAQ]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette question?')) {
      setFaqs(prev => prev.filter(f => f.id !== id));
    }
  };

  const toggleActive = (id: string) => {
    setFaqs(prev => prev.map(f =>
      f.id === id ? { ...f, isActive: !f.isActive } : f
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">FAQ</h1>
          <p className="text-gray-500 mt-1">Gérez les questions fréquemment posées</p>
        </div>
        <Button variant="secondary" icon="bi-plus-lg" onClick={openCreateModal}>
          Nouvelle Question
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-question-circle text-blue-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{faqs.length}</p>
              <p className="text-xs text-gray-500">Questions totales</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-check-circle text-green-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {faqs.filter(f => f.isActive).length}
              </p>
              <p className="text-xs text-gray-500">Actives</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <i className="bi bi-tags text-purple-600"></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {new Set(faqs.map(f => f.category)).size}
              </p>
              <p className="text-xs text-gray-500">Catégories</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            categoryFilter === 'all' ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
          }`}
        >
          Toutes ({faqs.length})
        </button>
        {Object.entries(categoryLabels).map(([key, label]) => {
          const count = faqs.filter(f => f.category === key).length;
          if (count === 0) return null;
          return (
            <button
              key={key}
              onClick={() => setCategoryFilter(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                categoryFilter === key ? 'bg-secondary text-white' : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* FAQ List */}
      <div className="space-y-3">
        {sortedFAQs.map((faq) => (
          <div
            key={faq.id}
            className={`bg-white dark:bg-gray-900 rounded-xl border transition-all ${
              faq.isActive
                ? 'border-gray-100 dark:border-gray-800'
                : 'border-gray-200 dark:border-gray-700 opacity-60'
            }`}
          >
            <div
              className="flex items-center gap-4 p-4 cursor-pointer"
              onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary" size="sm">
                    {categoryLabels[faq.category || 'general']}
                  </Badge>
                  {!faq.isActive && (
                    <Badge variant="default" size="sm">Inactive</Badge>
                  )}
                </div>
                <p className="font-medium text-gray-900 dark:text-white">{faq.questionFr}</p>
                <p className="text-sm text-gray-500">{faq.question}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">#{faq.order}</span>
                <i className={`bi bi-chevron-down transition-transform ${expandedId === faq.id ? 'rotate-180' : ''}`}></i>
              </div>
            </div>

            {/* Expanded Content */}
            {expandedId === faq.id && (
              <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-800">
                <div className="pt-4 space-y-3">
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase mb-1">Réponse (Français)</p>
                    <p className="text-gray-700 dark:text-gray-300">{faq.answerFr}</p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase mb-1">Answer (English)</p>
                    <p className="text-gray-700 dark:text-gray-300">{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Button size="sm" variant="outline" icon="bi-pencil" onClick={() => openEditModal(faq)}>
                      Modifier
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={faq.isActive ? 'bi-eye-slash' : 'bi-eye'}
                      onClick={() => toggleActive(faq.id)}
                    >
                      {faq.isActive ? 'Désactiver' : 'Activer'}
                    </Button>
                    <Button size="sm" variant="danger" icon="bi-trash" onClick={() => handleDelete(faq.id)}>
                      Supprimer
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {sortedFAQs.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <i className="bi bi-question-circle text-4xl text-gray-300 mb-3"></i>
          <p className="text-gray-500">Aucune question dans cette catégorie</p>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingFAQ ? 'Modifier la Question' : 'Nouvelle Question'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="secondary" onClick={handleSave}>
              {editingFAQ ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Questions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Question (Français) *
            </label>
            <input
              type="text"
              value={formData.questionFr || ''}
              onChange={(e) => setFormData({ ...formData, questionFr: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="Quels sont vos horaires d'ouverture?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Question (English)
            </label>
            <input
              type="text"
              value={formData.question || ''}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              placeholder="What are your operating hours?"
            />
          </div>

          {/* Answers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Réponse (Français) *
            </label>
            <textarea
              rows={4}
              value={formData.answerFr || ''}
              onChange={(e) => setFormData({ ...formData, answerFr: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Answer (English)
            </label>
            <textarea
              rows={4}
              value={formData.answer || ''}
              onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
            />
          </div>

          {/* Category, Order, Active */}
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <select
                value={formData.category || 'general'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as FAQCategory })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ordre
              </label>
              <input
                type="number"
                min="0"
                value={formData.order || 0}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800"
              />
            </div>
            <div className="flex items-end pb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive !== false}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Active (visible sur le site)</span>
              </label>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default FAQManagementPage;
