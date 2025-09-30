import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  FileText, 
  LogOut, 
  Bell, 
  MapPin,
  Camera,
  Clock,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Building2,
  Filter
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = ({ user, onLogout }) => {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [complaintsRes, departmentsRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/complaints`),
        axios.get(`${API}/departments`),
        axios.get(`${API}/analytics/dashboard`)
      ]);
      
      setComplaints(complaintsRes.data);
      setDepartments(departmentsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateComplaintStatus = async (complaintId, newStatus, assignedDepartment = null) => {
    try {
      const updateData = { status: newStatus };
      if (assignedDepartment) {
        updateData.assigned_department = assignedDepartment;
      }
      
      await axios.put(`${API}/complaints/${complaintId}`, updateData);
      
      // Update local state
      setComplaints(prev => prev.map(complaint => 
        complaint.id === complaintId 
          ? { ...complaint, ...updateData }
          : complaint
      ));
      
      toast.success('Complaint updated successfully');
    } catch (error) {
      console.error('Error updating complaint:', error);
      toast.error('Failed to update complaint');
    }
  };

  const assignDepartment = async (complaintId, departmentName) => {
    await updateComplaintStatus(complaintId, 'assigned', departmentName);
  };

  const getStatusColor = (status) => {
    const colors = {
      reported: 'bg-amber-100 text-amber-800 border-amber-200',
      assigned: 'bg-blue-100 text-blue-800 border-blue-200',
      in_progress: 'bg-purple-100 text-purple-800 border-purple-200',
      completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      verified: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[status] || colors.reported;
  };

  const getStatusIcon = (status) => {
    const icons = {
      reported: <Clock className="h-4 w-4" />,
      assigned: <Building2 className="h-4 w-4" />,
      in_progress: <AlertTriangle className="h-4 w-4" />,
      completed: <CheckCircle className="h-4 w-4" />,
      verified: <CheckCircle className="h-4 w-4" />
    };
    return icons[status] || icons.reported;
  };

  const formatStatus = (status) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredComplaints = statusFilter === 'all' 
    ? complaints 
    : complaints.filter(complaint => complaint.status === statusFilter);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center">
              <div className="h-8 w-8 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-lg mr-3"></div>
              <span className="text-xl font-bold text-gray-900">UrbanWatch Admin</span>
            </Link>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-blue-100 text-blue-700">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
              </div>
              
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-lg text-gray-600">
            Monitor and manage municipal complaints across the city.
          </p>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="card">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {analytics.total_complaints}
                  </CardTitle>
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>Total Complaints</CardDescription>
              </CardContent>
            </Card>

            <Card className="card">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {analytics.total_users}
                  </CardTitle>
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>Registered Users</CardDescription>
              </CardContent>
            </Card>

            <Card className="card">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {analytics.status_distribution.reported || 0}
                  </CardTitle>
                  <div className="h-12 w-12 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Bell className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>Pending Reports</CardDescription>
              </CardContent>
            </Card>

            <Card className="card">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {(analytics.status_distribution.completed || 0) + (analytics.status_distribution.verified || 0)}
                  </CardTitle>
                  <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-emerald-600" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>Resolved Issues</CardDescription>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Dashboard */}
        <Tabs defaultValue="complaints" className="space-y-6">
          <TabsList className="bg-white border border-gray-200">
            <TabsTrigger value="complaints" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700">
              <FileText className="h-4 w-4 mr-2" />
              Complaints
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="complaints">
            <Card className="card">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-xl">All Complaints</CardTitle>
                    <CardDescription>
                      Manage and track complaint resolution
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-3">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[180px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="reported">Reported</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="verified">Verified</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredComplaints.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No complaints found</h3>
                    <p className="text-gray-500">
                      {statusFilter === 'all' ? 'No complaints have been filed yet' : `No complaints with status "${formatStatus(statusFilter)}"`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredComplaints.map((complaint) => (
                      <div 
                        key={complaint.id} 
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
                        data-testid={`admin-complaint-${complaint.id}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-gray-900">
                                {complaint.title}
                              </h4>
                              <Badge 
                                className={`${getStatusColor(complaint.status)} flex items-center gap-1 ml-4`}
                                data-testid={`admin-status-${complaint.status}`}
                              >
                                {getStatusIcon(complaint.status)}
                                {formatStatus(complaint.status)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                              {complaint.description}
                            </p>
                            <div className="flex items-center gap-6 text-sm text-gray-500 mb-3">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {complaint.location.address}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {formatDate(complaint.created_at)}
                              </div>
                              {complaint.photos.length > 0 && (
                                <div className="flex items-center gap-1">
                                  <Camera className="h-4 w-4" />
                                  {complaint.photos.length} photo{complaint.photos.length !== 1 ? 's' : ''}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm">
                              <span className="text-gray-500">
                                Reported by: <span className="font-medium text-gray-700">{complaint.citizen_name}</span>
                              </span>
                              <span className="text-gray-500">
                                ID: <span className="font-mono text-gray-700">{complaint.id.slice(0, 8)}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                          {complaint.status === 'reported' && (
                            <Select onValueChange={(dept) => assignDepartment(complaint.id, dept)}>
                              <SelectTrigger className="w-[200px] h-8">
                                <Building2 className="h-4 w-4 mr-2" />
                                <SelectValue placeholder="Assign Department" />
                              </SelectTrigger>
                              <SelectContent>
                                {departments.map((dept) => (
                                  <SelectItem key={dept.id} value={dept.name}>
                                    {dept.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          
                          {complaint.status === 'assigned' && (
                            <Button 
                              size="sm" 
                              onClick={() => updateComplaintStatus(complaint.id, 'in_progress')}
                              className="h-8"
                            >
                              Mark In Progress
                            </Button>
                          )}
                          
                          {complaint.status === 'in_progress' && (
                            <Button 
                              size="sm" 
                              onClick={() => updateComplaintStatus(complaint.id, 'completed')}
                              className="h-8 bg-emerald-600 hover:bg-emerald-700"
                            >
                              Mark Completed
                            </Button>
                          )}
                          
                          {complaint.assigned_department && (
                            <div className="text-sm text-gray-500">
                              Assigned to: <span className="font-medium text-gray-700">{complaint.assigned_department}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="card">
                <CardHeader>
                  <CardTitle>Status Distribution</CardTitle>
                  <CardDescription>Complaints by current status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analytics && Object.entries(analytics.status_distribution).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`h-3 w-3 rounded-full ${getStatusColor(status).split(' ')[0]}`}></div>
                        <span className="capitalize">{formatStatus(status)}</span>
                      </div>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="card">
                <CardHeader>
                  <CardTitle>Category Breakdown</CardTitle>
                  <CardDescription>Issues by category</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analytics && Object.entries(analytics.category_distribution).map(([category, count]) => (
                    <div key={category} className="flex items-center justify-between">
                      <span className="capitalize">{formatStatus(category)}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
