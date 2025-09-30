import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  User, 
  Plus, 
  Search, 
  LogOut, 
  Bell, 
  MapPin,
  Camera,
  Clock,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CitizenPortal = ({ user, onLogout }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyComplaints();
  }, [user]);

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/complaints?citizen_phone=${user.phone}`);
      setComplaints(response.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      toast.error('Failed to load your complaints');
    } finally {
      setLoading(false);
    }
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
      assigned: <User className="h-4 w-4" />,
      in_progress: <Search className="h-4 w-4" />,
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center">
              <div className="h-8 w-8 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-lg mr-3"></div>
              <span className="text-xl font-bold text-gray-900">UrbanWatch</span>
            </Link>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-emerald-100 text-emerald-700">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">+91 {user.phone}</p>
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
            Welcome, {user.name}!
          </h1>
          <p className="text-lg text-gray-600">
            Track your complaints and report new issues in your area.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-hover cursor-pointer" onClick={() => navigate('/submit')}>
            <CardHeader className="pb-3">
              <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-3">
                <Plus className="h-6 w-6 text-emerald-600" />
              </div>
              <CardTitle className="text-lg">New Complaint</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Report a new issue with photos and location
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="card-hover cursor-pointer" onClick={() => navigate('/track')}>
            <CardHeader className="pb-3">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                <Search className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Track Complaint</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Check status of any complaint by ID
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="card">
            <CardHeader className="pb-3">
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                <Bell className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle className="text-lg">My Complaints</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Total: {complaints.length} complaints filed
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="card">
            <CardHeader className="pb-3">
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="text-lg">Resolved</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                {complaints.filter(c => ['completed', 'verified'].includes(c.status)).length} issues resolved
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* My Complaints */}
        <Card className="card">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-xl">My Complaints</CardTitle>
                <CardDescription>
                  Track all your submitted complaints
                </CardDescription>
              </div>
              <Button 
                onClick={() => navigate('/submit')} 
                className="btn-primary"
                data-testid="submit-new-complaint-btn"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Complaint
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : complaints.length === 0 ? (
              <div className="text-center py-12">
                <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No complaints yet</h3>
                <p className="text-gray-500 mb-6">Start by reporting your first issue</p>
                <Button onClick={() => navigate('/submit')} className="btn-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Submit First Complaint
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {complaints.map((complaint) => (
                  <div 
                    key={complaint.id} 
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
                    data-testid={`complaint-${complaint.id}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {complaint.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {complaint.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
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
                      </div>
                      <div className="ml-4">
                        <Badge 
                          className={`${getStatusColor(complaint.status)} flex items-center gap-1`}
                          data-testid={`status-${complaint.status}`}
                        >
                          {getStatusIcon(complaint.status)}
                          {formatStatus(complaint.status)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                      <div className="text-sm text-gray-500">
                        ID: {complaint.id.slice(0, 8)}
                        {complaint.assigned_department && (
                          <span className="ml-4">
                            Assigned to: <span className="font-medium text-gray-700">{complaint.assigned_department}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CitizenPortal;
