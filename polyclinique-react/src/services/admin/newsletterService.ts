/**
 * Admin Newsletter Service
 * Handles newsletter subscriber management for admin panel
 */
import { api } from '../api';

// ===========================================
// Types
// ===========================================

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  status: 'active' | 'unsubscribed';
  source: 'website' | 'manual' | 'import';
  subscribedAt: string;
  unsubscribedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriberFilters {
  search?: string;
  status?: 'active' | 'unsubscribed';
  page?: number;
  pageSize?: number;
}

export interface PaginatedSubscribers {
  items: NewsletterSubscriber[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SubscriberStats {
  total: number;
  active: number;
  unsubscribed: number;
  thisMonth: number;
}

export interface AddSubscriberDto {
  email: string;
  name?: string;
}

// ===========================================
// Service
// ===========================================

export const adminNewsletterService = {
  /**
   * Get all subscribers (paginated)
   */
  async getAll(filters?: SubscriberFilters): Promise<PaginatedSubscribers> {
    return api.getPaginated<NewsletterSubscriber>('/admin/newsletter', filters as Record<string, unknown>);
  },

  /**
   * Get subscriber statistics
   */
  async getStats(): Promise<SubscriberStats> {
    return api.get<SubscriberStats>('/admin/newsletter/stats');
  },

  /**
   * Add a subscriber manually
   */
  async add(data: AddSubscriberDto): Promise<NewsletterSubscriber> {
    return api.post<NewsletterSubscriber>('/admin/newsletter', data);
  },

  /**
   * Delete a subscriber
   */
  async delete(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/newsletter/${id}`);
  },

  /**
   * Fetch all subscribers (handles pagination internally)
   */
  async fetchAllSubscribers(status?: 'active' | 'unsubscribed'): Promise<NewsletterSubscriber[]> {
    const allSubscribers: NewsletterSubscriber[] = [];
    let page = 1;
    const pageSize = 100;
    let hasMore = true;

    while (hasMore) {
      const response = await api.getPaginated<NewsletterSubscriber>('/admin/newsletter', {
        status,
        page,
        pageSize,
      } as Record<string, unknown>);
      
      allSubscribers.push(...response.items);
      hasMore = page < response.totalPages;
      page++;
    }
    
    return allSubscribers;
  },

  /**
   * Export subscribers as CSV
   */
  async exportCSV(status?: 'active' | 'unsubscribed'): Promise<Blob> {
    const allSubscribers = await this.fetchAllSubscribers(status);
    
    // Build CSV content
    const headers = ['Email', 'Nom', 'Statut', 'Source', 'Date inscription'];
    const rows = allSubscribers.map(s => [
      s.email,
      s.name || '',
      s.status === 'active' ? 'Actif' : 'Désabonné',
      s.source === 'website' ? 'Site web' : s.source === 'manual' ? 'Manuel' : 'Import',
      new Date(s.subscribedAt).toLocaleDateString('fr-FR'),
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');
    
    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  },

  /**
   * Export subscribers as Excel (using HTML table format that Excel imports properly)
   */
  async exportExcel(status?: 'active' | 'unsubscribed'): Promise<Blob> {
    const allSubscribers = await this.fetchAllSubscribers(status);
    
    const statusLabel = status === 'active' ? 'Actifs' : status === 'unsubscribed' ? 'Désabonnés' : 'Tous';
    const currentDate = new Date().toLocaleDateString('fr-FR');

    // Build HTML table that Excel can import properly
    let html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta name="ProgId" content="Excel.Sheet">
<!--[if gte mso 9]>
<xml>
<x:ExcelWorkbook>
<x:ExcelWorksheets>
<x:ExcelWorksheet>
<x:Name>Abonnés</x:Name>
<x:WorksheetOptions>
<x:DisplayGridlines/>
</x:WorksheetOptions>
</x:ExcelWorksheet>
</x:ExcelWorksheets>
</x:ExcelWorkbook>
</xml>
<![endif]-->
<style>
  table { border-collapse: collapse; }
  th { 
    background-color: #10b981; 
    color: white; 
    font-weight: bold; 
    padding: 10px;
    border: 1px solid #0d9668;
    text-align: left;
  }
  td { 
    padding: 8px; 
    border: 1px solid #e5e7eb;
  }
  tr:nth-child(even) { background-color: #f9fafb; }
  .title { font-size: 16pt; font-weight: bold; margin-bottom: 10px; }
  .subtitle { font-size: 10pt; color: #666; margin-bottom: 20px; }
  .status-active { color: #10b981; }
  .status-unsubscribed { color: #ef4444; }
</style>
</head>
<body>
<div class="title">Polyclinique Dukire Tubane - Liste des abonnés (${statusLabel})</div>
<div class="subtitle">Exporté le ${currentDate} - Total: ${allSubscribers.length} abonné(s)</div>
<table>
<thead>
<tr>
  <th>#</th>
  <th>Email</th>
  <th>Nom</th>
  <th>Statut</th>
  <th>Source</th>
  <th>Date inscription</th>
</tr>
</thead>
<tbody>`;

    allSubscribers.forEach((s, index) => {
      const statusClass = s.status === 'active' ? 'status-active' : 'status-unsubscribed';
      const statusText = s.status === 'active' ? 'Actif' : 'Désabonné';
      const sourceText = s.source === 'website' ? 'Site web' : s.source === 'manual' ? 'Manuel' : 'Import';
      const date = new Date(s.subscribedAt).toLocaleDateString('fr-FR');
      
      html += `
<tr>
  <td>${index + 1}</td>
  <td>${this.escapeHtml(s.email)}</td>
  <td>${this.escapeHtml(s.name || '-')}</td>
  <td class="${statusClass}">${statusText}</td>
  <td>${sourceText}</td>
  <td>${date}</td>
</tr>`;
    });

    html += `
</tbody>
</table>
</body>
</html>`;

    // Use proper MIME type for Excel HTML
    return new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  },

  /**
   * Export subscribers as PDF
   */
  async exportPDF(status?: 'active' | 'unsubscribed'): Promise<Blob> {
    const allSubscribers = await this.fetchAllSubscribers(status);
    
    // Build HTML content for PDF
    const statusLabel = status === 'active' ? 'Actifs' : status === 'unsubscribed' ? 'Désabonnés' : 'Tous';
    const currentDate = new Date().toLocaleDateString('fr-FR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    let html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Liste des abonnés - ${statusLabel}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { 
      font-family: 'Segoe UI', Arial, sans-serif; 
      font-size: 10pt;
      color: #333;
      line-height: 1.4;
    }
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 2px solid #10b981;
    }
    .header h1 {
      color: #10b981;
      margin: 0 0 5px 0;
      font-size: 18pt;
    }
    .header .subtitle {
      color: #666;
      font-size: 11pt;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      font-size: 9pt;
      color: #666;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    th {
      background: #10b981;
      color: white;
      padding: 10px 8px;
      text-align: left;
      font-weight: 600;
      font-size: 9pt;
    }
    td {
      padding: 8px;
      border-bottom: 1px solid #e5e7eb;
      font-size: 9pt;
    }
    tr:nth-child(even) {
      background: #f9fafb;
    }
    .status-active {
      color: #10b981;
      font-weight: 500;
    }
    .status-unsubscribed {
      color: #ef4444;
      font-weight: 500;
    }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      font-size: 8pt;
      color: #999;
    }
    .total {
      margin-top: 15px;
      text-align: right;
      font-weight: 600;
      color: #333;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Polyclinique Dukire Tubane</h1>
    <div class="subtitle">Liste des abonnés à la newsletter - ${statusLabel}</div>
  </div>
  
  <div class="meta">
    <span>Exporté le ${currentDate}</span>
    <span>Total: ${allSubscribers.length} abonné${allSubscribers.length > 1 ? 's' : ''}</span>
  </div>
  
  <table>
    <thead>
      <tr>
        <th style="width: 5%">#</th>
        <th style="width: 30%">Email</th>
        <th style="width: 20%">Nom</th>
        <th style="width: 15%">Statut</th>
        <th style="width: 15%">Source</th>
        <th style="width: 15%">Date inscription</th>
      </tr>
    </thead>
    <tbody>`;

    allSubscribers.forEach((s, index) => {
      const statusClass = s.status === 'active' ? 'status-active' : 'status-unsubscribed';
      const statusText = s.status === 'active' ? 'Actif' : 'Désabonné';
      const sourceText = s.source === 'website' ? 'Site web' : s.source === 'manual' ? 'Manuel' : 'Import';
      const date = new Date(s.subscribedAt).toLocaleDateString('fr-FR');
      
      html += `
      <tr>
        <td>${index + 1}</td>
        <td>${this.escapeHtml(s.email)}</td>
        <td>${this.escapeHtml(s.name || '-')}</td>
        <td class="${statusClass}">${statusText}</td>
        <td>${sourceText}</td>
        <td>${date}</td>
      </tr>`;
    });

    html += `
    </tbody>
  </table>
  
  <div class="footer">
    Polyclinique Dukire Tubane - Carama, Gahahe, Burundi<br>
    Tél: +257 61 24 90 34 | Email: dukiretubane@gmail.com
  </div>
</body>
</html>`;

    return new Blob([html], { type: 'text/html' });
  },

  /**
   * Helper: Escape XML special characters
   */
  escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  },

  /**
   * Helper: Escape HTML special characters
   */
  escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },
};

export default adminNewsletterService;
