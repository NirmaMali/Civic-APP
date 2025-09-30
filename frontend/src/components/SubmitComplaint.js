import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Camera, 
  MapPin, 
  Upload, 
  X,
  CheckCircle,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SubmitComplaint = ({ user }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: {
      latitude: 0,
      longitude: 0,
      address: ''
    },
    is_anonymous: false
  });
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const navigate = useNavigate();

  const categories = [
    { value: 'road_maintenance', label: 'Road Maintenance (Potholes, Repairs)' },
    { value: 'street_lighting', label: 'Street Lighting' },
    { value: 'water_supply', label: 'Water Supply Issues' },
    { value: 'sewage', label: 'Sewage & Drainage' },
    { value: 'garbage_collection', label: 'Garbage Collection' },
    { value: 'parks_gardens', label: 'Parks & Gardens' },
    { value: 'other', label: 'Other Issues' }
  ];

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData(prev => ({
            ...prev,
            location: {
              ...prev.location,
              latitude,
              longitude,
              address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
            }
          }));
        },
        (error) => {
          console.log('Location access denied:', error);
          toast.info('Location access denied. Please enter address manually.');
        }
      );
    }
  }, []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLocationChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value
      }
    }));
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 5) {
      toast.error('Maximum 5 photos allowed');
      return;
    }

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error(`File ${file.name} is too large. Maximum 5MB per photo.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotos(prev => [...prev, {
          file,
          preview: e.target.result,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.location.address.trim()) {
      toast.error('Please provide a location/address');
      return;
    }

    setLoading(true);

    try {
      // Create complaint
      const complaintData = {
        ...formData,
        citizen_phone: user.phone,
        citizen_name: formData.is_anonymous ? 'Anonymous' : user.name
      };

      const response = await axios.post(`${API}/complaints`, complaintData);
      const newComplaintId = response.data.id;

      // Upload photos if any
      if (photos.length > 0) {
        for (const photo of photos) {
          const formData = new FormData();
          formData.append('file', photo.file);
          
          try {
            await axios.post(`${API}/complaints/${newComplaintId}/photos`, formData, {
              headers: {
                'Content-Type': 'multipart/form-data'
              }
            });
          } catch (error) {
            console.error('Error uploading photo:', error);
          }
        }
      }

      setComplaintId(newComplaintId);
      setSubmitted(true);
      toast.success('Complaint submitted successfully!');
      
    } catch (error) {
      console.error('Error submitting complaint:', error);
      toast.error('Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <Card className="card shadow-xl border-0">
            <CardHeader className="text-center pb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-2xl mb-4 mx-auto">
                <CheckCircle className="h-8 w-8 text-emerald-600" />
              </div>
              <CardTitle className="text-xl text-emerald-700">Complaint Submitted!</CardTitle>
              <CardDescription>
                Your complaint has been registered successfully
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Complaint ID</p>
                <p className="font-mono text-lg font-medium text-gray-900">
                  {complaintId.slice(0, 8)}
                </p>
              </div>
              
              <Alert className="border-emerald-200 bg-emerald-50">
                <AlertDescription className="text-emerald-700">
                  Save this ID to track your complaint status. You'll receive updates as we work on resolving your issue.
                </AlertDescription>
              </Alert>
              
              <div className="flex flex-col gap-3 pt-4">
                <Button 
                  onClick={() => navigate('/citizen')}
                  className="btn-primary"
                  data-testid="go-to-dashboard-btn"
                >
                  Go to Dashboard
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/track')}
                >
                  Track This Complaint
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
            
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Submit New Complaint
          </h1>
          <p className="text-lg text-gray-600">
            Help us improve your community by reporting issues that need attention.
          </p>
        </div>

        <Card className="card shadow-xl border-0">
          <CardHeader>
            <CardTitle>Complaint Details</CardTitle>
            <CardDescription>
              Please provide as much detail as possible to help us address your concern effectively.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="form-label required">Issue Title *</Label>
                  <Input
                    id="title"
                    placeholder="Brief description of the issue"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="form-input"
                    required
                    data-testid="complaint-title-input"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category" className="form-label required">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger className="form-input">
                      <SelectValue placeholder="Select issue category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="form-label required">Detailed Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Please describe the issue in detail, including when you first noticed it and how it affects the community..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="form-input min-h-[100px]"
                  required
                  data-testid="complaint-description-input"
                />
              </div>

              {/* Location */}
              <div className="space-y-4">
                <Label className="form-label required">Location *</Label>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude" className="text-sm text-gray-600">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      placeholder="Latitude"
                      value={formData.location.latitude}
                      onChange={(e) => handleLocationChange('latitude', parseFloat(e.target.value) || 0)}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="longitude" className="text-sm text-gray-600">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      placeholder="Longitude"
                      value={formData.location.longitude}
                      onChange={(e) => handleLocationChange('longitude', parseFloat(e.target.value) || 0)}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-sm text-gray-600">Address/Landmark</Label>
                    <Input
                      id="address"
                      placeholder="Street address or nearby landmark"
                      value={formData.location.address}
                      onChange={(e) => handleLocationChange('address', e.target.value)}
                      className="form-input"
                      required
                      data-testid="complaint-address-input"
                    />
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="h-4 w-4" />
                  <span>Location access {formData.location.latitude ? 'granted' : 'denied'}. You can manually enter coordinates or just provide an address.</span>
                </div>
              </div>

              {/* Photo Upload */}
              <div className="space-y-4">
                <Label className="form-label">Photos (Optional)</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    id="photo-upload"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={photos.length >= 5}
                    data-testid="photo-upload-input"
                  />
                  <label htmlFor="photo-upload" className="cursor-pointer">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-1">
                      {photos.length >= 5 ? 'Maximum 5 photos reached' : 'Click to upload photos or drag and drop'}
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG up to 5MB each</p>
                  </label>
                </div>
                
                {photos.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={photo.preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`remove-photo-${index}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <p className="text-xs text-gray-500 mt-1 truncate">{photo.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Privacy Option */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={formData.is_anonymous}
                  onChange={(e) => handleInputChange('is_anonymous', e.target.checked)}
                  className="rounded border-gray-300"
                  data-testid="anonymous-checkbox"
                />
                <Label htmlFor="anonymous" className="text-sm text-gray-700">
                  Submit anonymously (your name will be hidden from public view)
                </Label>
              </div>

              {/* Submit Button */}
              <div className="pt-6 border-t border-gray-200">
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full btn-primary text-lg py-3"
                  data-testid="submit-complaint-btn"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Submitting Complaint...
                    </>
                  ) : (
                    <>
                      <Camera className="mr-2 h-5 w-5" />
                      Submit Complaint
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default SubmitComplaint;
