import React, { useState, useEffect } from 'react';
import { documentAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Info, 
  Trash2, 
  Filter,
  Search,
  Eye,
  EyeOff
} from 'lucide-react';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({});
  const [filters, setFilters] = useState({
    type: '',
    priority: '',
    is_read: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 20,
    total_count: 0,
    total_pages: 0
  });

  // Load notifications and summary
  useEffect(() => {
    loadNotifications();
    loadSummary();
  }, [filters, pagination.page]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page,
        page_size: pagination.page_size,
        ...filters
      });
      
      const response = await documentAPI.getNotifications(params.toString());
      setNotifications(response.notifications);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error loading notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const response = await documentAPI.getNotificationSummary();
      setSummary(response);
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await documentAPI.markNotificationRead(notificationId);
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId 
            ? { ...n, is_read: true, read_at: new Date().toISOString() }
            : n
        )
      );
      loadSummary(); // Refresh summary
      toast.success('Notification marked as read');
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await documentAPI.markAllNotificationsRead();
      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      );
      loadSummary(); // Refresh summary
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const deleteNotification = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      await documentAPI.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      loadSummary(); // Refresh summary
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'VERIFICATION_FAILED':
      case 'TAMPERING_DETECTED':
        return <XCircle className="w-5 h-5 text-error-600" />;
      case 'SYSTEM_ALERT':
        return <AlertTriangle className="w-5 h-5 text-warning-600" />;
      case 'UPLOAD_SUCCESS':
        return <CheckCircle className="w-5 h-5 text-success-600" />;
      default:
        return <Info className="w-5 h-5 text-primary-600" />;
    }
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      LOW: 'bg-success-100 text-success-800',
      MEDIUM: 'bg-warning-100 text-warning-800',
      HIGH: 'bg-error-100 text-error-800',
      CRITICAL: 'bg-error-200 text-error-900'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[priority] || 'bg-gray-100 text-gray-800'}`}>
        {priority}
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const colors = {
      VERIFICATION_FAILED: 'bg-error-100 text-error-800',
      TAMPERING_DETECTED: 'bg-error-200 text-error-900',
      SYSTEM_ALERT: 'bg-warning-100 text-warning-800',
      UPLOAD_SUCCESS: 'bg-success-100 text-success-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[type] || 'bg-gray-100 text-gray-800'}`}>
        {type.replace('_', ' ')}
      </span>
    );
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        notification.title.toLowerCase().includes(searchTerm) ||
        notification.message.toLowerCase().includes(searchTerm) ||
        notification.document_title?.toLowerCase().includes(searchTerm) ||
        notification.verifier_email.toLowerCase().includes(searchTerm)
      );
    }
    return true;
  });

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
            <p className="text-gray-600">Monitor document verification attempts and system alerts</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Bell className="w-5 h-5" />
              <span>{summary.total_unread || 0} unread</span>
            </div>
            <button
              onClick={markAllAsRead}
              disabled={!summary.total_unread}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Mark All Read
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 bg-error-100 rounded-lg">
              <XCircle className="w-6 h-6 text-error-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Verification Failures</p>
              <p className="text-2xl font-bold text-gray-900">{summary.by_type?.VERIFICATION_FAILED || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 bg-error-200 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-error-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Tampering Detected</p>
              <p className="text-2xl font-bold text-gray-900">{summary.by_type?.TAMPERING_DETECTED || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 bg-warning-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">System Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{summary.by_type?.SYSTEM_ALERT || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 bg-success-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upload Success</p>
              <p className="text-2xl font-bold text-gray-900">{summary.by_type?.UPLOAD_SUCCESS || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              />
            </div>
          </div>
          
          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
          >
            <option value="">All Types</option>
            <option value="VERIFICATION_FAILED">Verification Failed</option>
            <option value="TAMPERING_DETECTED">Tampering Detected</option>
            <option value="SYSTEM_ALERT">System Alert</option>
            <option value="UPLOAD_SUCCESS">Upload Success</option>
          </select>
          
          <select
            value={filters.priority}
            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
          
          <select
            value={filters.is_read}
            onChange={(e) => setFilters(prev => ({ ...prev, is_read: e.target.value }))}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
          >
            <option value="">All Status</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </select>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No notifications found</p>
            <p className="text-gray-500 text-sm mt-2">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-6 hover:bg-gray-50 transition-colors duration-200 ${
                  !notification.is_read ? 'bg-primary-50' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className={`text-lg font-semibold ${
                          !notification.is_read ? 'text-primary-900' : 'text-gray-900'
                        }`}>
                          {notification.title}
                        </h3>
                        {getPriorityBadge(notification.priority)}
                        {getTypeBadge(notification.type)}
                        {!notification.is_read && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                            New
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {notification.message}
                      </p>
                      
                      <div className="flex flex-wrap gap-6 text-sm text-gray-500">
                        {notification.document_title && (
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Document:</span> 
                            <span className="bg-gray-100 px-2 py-1 rounded text-xs">{notification.document_title}</span>
                          </div>
                        )}
                        {notification.verifier_email && (
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Verifier:</span> 
                            <span className="bg-gray-100 px-2 py-1 rounded text-xs">{notification.verifier_email}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Time:</span> 
                          <span className="bg-gray-100 px-2 py-1 rounded text-xs">{notification.time_ago}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    {!notification.is_read ? (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-200"
                        title="Mark as read"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                        title="Mark as unread"
                      >
                        <EyeOff className="w-4 h-4" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="p-2 text-gray-400 hover:text-error-600 hover:bg-error-50 rounded-lg transition-colors duration-200"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.total_pages > 1 && (
        <div className="mt-8 flex items-center justify-between bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="text-sm text-gray-700">
            Showing {((pagination.page - 1) * pagination.page_size) + 1} to{' '}
            {Math.min(pagination.page * pagination.page_size, pagination.total_count)} of{' '}
            {pagination.total_count} results
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Previous
            </button>
            
            <span className="px-4 py-2 text-sm text-gray-700 bg-gray-50 rounded-lg">
              Page {pagination.page} of {pagination.total_pages}
            </span>
            
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page === pagination.total_pages}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
