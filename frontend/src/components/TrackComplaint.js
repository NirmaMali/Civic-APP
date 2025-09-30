import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Search, 
  MapPin,
  Camera,
  Clock,
  CheckCircle,
  User,
  AlertTriangle,
  ArrowLeft
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TrackComplaint = () => {
  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!complaintId.trim()) {
      toast.error('Please enter a complaint ID');
      return;
    }

    setLoading(true);
    setNotFound(false);
    setComplaint(null);

    try {
      // Try to find complaint by partial ID match
      const response = await axios.get(`${API}/complaints`);
      const complaints = response.data;
      
      const foundComplaint = complaints.find(c => 
        c.id.toLowerCase().startsWith(complaintId.toLowerCase()) ||
        c.id.toLowerCase().includes(complaintId.toLowerCase())
      );

      if (foundComplaint) {
        setComplaint(foundComplaint);
        setNotFound(false);
      } else {
        setNotFound(true);
        setComplaint(null);
      }
    } catch (error) {
      console.error('Error searching complaint:', error);
      toast.error('Failed to search complaint. Please try again.');
      setNotFound(true);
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
      reported: <Clock className="h-5 w-5" />,
      assigned: <User className="h-5 w-5" />,
      in_progress: <AlertTriangle className="h-5 w-5" />,
      completed: <CheckCircle className="h-5 w-5" />,
      verified: <CheckCircle className="h-5 w-5" />
    };
    return icons[status] || icons.reported;
  };

  const formatStatus = (status) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusSteps = (currentStatus) => {
    const allSteps = [
      { key: 'reported', label: 'Reported', description: 'Complaint submitted' },
      { key: 'assigned', label: 'Assigned', description: 'Assigned to department' },
      { key: 'in_progress', label: 'In Progress', description: 'Work in progress' },
      { key: 'completed', label: 'Completed', description: 'Issue resolved' },
      { key: 'verified', label: 'Verified', description: 'Verified by citizen' }
    ];

    const currentIndex = allSteps.findIndex(step => step.key === currentStatus);
    return allSteps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      current: index === currentIndex
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center">
              <div className="h-8 w-8 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-lg mr-3"></div>
              <span className="text-xl font-bold text-gray-900">UrbanWatch</span>
            </Link>
            
            <Link to="/">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Track Your Complaint
          </h1>
          <p className="text-lg text-gray-600">
            Enter your complaint ID to check the current status and progress.
          </p>
        </div>

        {/* Search Form */}
        <Card className="card shadow-xl border-0 mb-8">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Search className="h-5 w-5" />
              Search Complaint
            </CardTitle>
            <CardDescription>
              Enter the full complaint ID or first few characters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="complaintId" className="sr-only">Complaint ID</Label>
                <Input
                  id="complaintId"
                  type="text"
                  placeholder="Enter complaint ID (e.g., abc12345)"
                  value={complaintId}
                  onChange={(e) => setComplaintId(e.target.value)}
                  className="form-input"
                  required
                  data-testid="complaint-id-input"
                />
              </div>
              <Button 
                type="submit" 
                disabled={loading}
                className="btn-primary"
                data-testid="search-complaint-btn"
              >
                {loading ? 'Searching...' : 'Track'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {notFound && (
          <Alert className="border-red-200 bg-red-50 mb-8">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-red-700">
              No complaint found with ID "{complaintId}". Please check the ID and try again.
            </AlertDescription>
          </Alert>
        )}

        {complaint && (
          <div className="space-y-6">
            {/* Complaint Details */}
            <Card className="card shadow-xl border-0">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl mb-2">{complaint.title}</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>ID: <span className="font-mono text-gray-700">{complaint.id.slice(0, 8)}</span></span>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDate(complaint.created_at)}
                      </div>
                    </div>
                  </div>
                  <Badge 
                    className={`${getStatusColor(complaint.status)} flex items-center gap-1 text-sm px-3 py-1`}
                    data-testid={`tracked-status-${complaint.status}`}
                  >
                    {getStatusIcon(complaint.status)}
                    {formatStatus(complaint.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-gray-600">{complaint.description}</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Location</h4>
                    <div className="flex items-start gap-2 text-gray-600">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <p>{complaint.location.address}</p>
                        <p className="text-sm text-gray-500">
                          {complaint.location.latitude.toFixed(6)}, {complaint.location.longitude.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Details</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Category:</span> {formatStatus(complaint.category)}
                      </div>
                      <div>
                        <span className="font-medium">Reported by:</span> {complaint.citizen_name}
                      </div>
                      {complaint.assigned_department && (
                        <div>
                          <span className="font-medium">Assigned to:</span> {complaint.assigned_department}
                        </div>
                      )}
                      {complaint.photos.length > 0 && (
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4" />
                          <span>{complaint.photos.length} photo{complaint.photos.length !== 1 ? 's' : ''} attached</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <Card className="card shadow-xl border-0">
              <CardHeader>
                <CardTitle>Progress Timeline</CardTitle>
                <CardDescription>
                  Track the progress of your complaint resolution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getStatusSteps(complaint.status).map((step, index) => (
                    <div key={step.key} className="flex items-center gap-4">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        step.completed 
                          ? 'bg-emerald-100 text-emerald-600' 
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {step.completed ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className={`font-medium ${
                          step.current ? 'text-emerald-700' : 
                          step.completed ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {step.label}
                          {step.current && (
                            <span className="ml-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                              Current
                            </span>
                          )}
                        </div>
                        <div className={`text-sm ${
                          step.completed ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          {step.description}
                        </div>
                      </div>
                      
                      {index < getStatusSteps(complaint.status).length - 1 && (
                        <div className={`absolute left-4 top-8 w-0.5 h-8 ${
                          step.completed ? 'bg-emerald-200' : 'bg-gray-200'
                        }`} style={{ marginTop: '2rem' }}></div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Photos */}
            {complaint.photos.length > 0 && (
              <Card className="card shadow-xl border-0">
                <CardHeader>
                  <CardTitle>Attached Photos</CardTitle>
                  <CardDescription>
                    Photos submitted with this complaint
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {complaint.photos.map((photo, index) => (
                      <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={`${BACKEND_URL}${photo}`}
                          alt={`Complaint photo ${index + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                          onClick={() => window.open(`${BACKEND_URL}${photo}`, '_blank')}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default TrackComplaint;
