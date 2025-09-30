import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Camera, Bell, Shield, Users, BarChart3, Smartphone, Clock } from 'lucide-react';

const LandingPage = () => {
  const [activeTab, setActiveTab] = useState('citizen');

  const features = {
    citizen: [
      {
        icon: <Smartphone className="h-6 w-6" />,
        title: "Easy OTP Login",
        description: "Quick access with just your mobile number"
      },
      {
        icon: <Camera className="h-6 w-6" />,
        title: "Photo Reports",
        description: "Capture and upload issue photos instantly"
      },
      {
        icon: <MapPin className="h-6 w-6" />,
        title: "Location Pinning",
        description: "Drop precise location pins on the map"
      },
      {
        icon: <Bell className="h-6 w-6" />,
        title: "Real-time Tracking",
        description: "Get live updates on your complaint status"
      }
    ],
    admin: [
      {
        icon: <BarChart3 className="h-6 w-6" />,
        title: "Central Dashboard",
        description: "Monitor all complaints from one place"
      },
      {
        icon: <Users className="h-6 w-6" />,
        title: "Department Assignment",
        description: "Route complaints to appropriate departments"
      },
      {
        icon: <Clock className="h-6 w-6" />,
        title: "Performance Tracking",
        description: "Monitor department response times"
      },
      {
        icon: <Shield className="h-6 w-6" />,
        title: "Analytics & Reports",
        description: "Generate insights from complaint data"
      }
    ]
  };

  const stats = [
    { label: "Issues Resolved", value: "12,500+" },
    { label: "Active Citizens", value: "8,200+" },
    { label: "Departments Connected", value: "25+" },
    { label: "Response Time", value: "< 2 days" }
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="h-8 w-8 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-lg mr-3"></div>
                <span className="text-xl font-bold text-gray-900">UrbanWatch</span>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => setActiveTab('citizen')}
                className={`nav-link ${activeTab === 'citizen' ? 'text-emerald-600' : ''}`}
              >
                Citizens
              </button>
              <button 
                onClick={() => setActiveTab('admin')}
                className={`nav-link ${activeTab === 'admin' ? 'text-emerald-600' : ''}`}
              >
                Administrators
              </button>
              <Link to="/track" className="nav-link">Track Complaint</Link>
              <Link to="/login">
                <Button className="btn-primary">Get Started</Button>
              </Link>
            </div>
            <div className="md:hidden">
              <Link to="/login">
                <Button size="sm" className="btn-primary">Login</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative gradient-hero text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center animate-slide-up">
            <Badge className="bg-white/20 text-white border-white/30 mb-6" variant="outline">
              Transforming Municipal Services
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Smart City,
              <br />
              <span className="text-emerald-300">Smarter Solutions</span>
            </h1>
            <p className="text-xl lg:text-2xl text-emerald-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Connect citizens with municipal services through our intelligent complaint management platform. 
              Report issues, track progress, and build better communities together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login">
                <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold px-8 py-4 text-lg">
                  Start Reporting
                </Button>
              </Link>
              <Link to="/track">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 font-semibold px-8 py-4 text-lg">
                  Track Complaint
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Animated background elements */}
        <div className="absolute top-20 left-10 animate-float" style={{ animationDelay: '0s' }}>
          <div className="w-4 h-4 bg-white/20 rounded-full"></div>
        </div>
        <div className="absolute top-40 right-20 animate-float" style={{ animationDelay: '2s' }}>
          <div className="w-3 h-3 bg-emerald-300/30 rounded-full"></div>
        </div>
        <div className="absolute bottom-32 left-1/4 animate-float" style={{ animationDelay: '4s' }}>
          <div className="w-2 h-2 bg-white/30 rounded-full"></div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-emerald-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Every User
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Whether you're a citizen reporting issues or an administrator managing the city, 
              we've built the tools you need.
            </p>
          </div>

          {/* Feature Tabs */}
          <div className="flex justify-center mb-12">
            <div className="bg-white rounded-xl p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setActiveTab('citizen')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'citizen'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                For Citizens
              </button>
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'admin'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                For Administrators
              </button>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features[activeTab].map((feature, index) => (
              <Card key={index} className="card-hover group">
                <CardHeader>
                  <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-emerald-200 transition-colors duration-200">
                    <div className="text-emerald-600">
                      {feature.icon}
                    </div>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Ready to Transform Your City?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of citizens and municipal workers who are already making their communities better.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 font-semibold px-8 py-4 text-lg">
                Get Started Today
              </Button>
            </Link>
            <Link to="/track">
              <Button size="lg" variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800 font-semibold px-8 py-4 text-lg">
                Track a Complaint
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="h-8 w-8 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-lg mr-3"></div>
              <span className="text-xl font-bold text-gray-900">UrbanWatch</span>
            </div>
            <p className="text-gray-600">
              Making cities smarter, one complaint at a time.
            </p>
            <p className="text-sm text-gray-500 mt-4">
              © 2024 UrbanWatch. Built for better communities.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
