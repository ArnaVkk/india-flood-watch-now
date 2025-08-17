import React, { useState, useRef } from 'react';
import { Camera, MapPin, Upload, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { geolocationService, type Location } from '@/services/geolocation';

interface FloodReportProps {
  onClose?: () => void;
  onSubmit?: (report: FloodReport) => void;
}

interface FloodReport {
  id: string;
  location: Location;
  description: string;
  severity: number;
  photos: File[];
  reporterContact?: string;
  timestamp: string;
}

const FloodReporting = ({ onClose, onSubmit }: FloodReportProps) => {
  const [location, setLocation] = useState<Location | null>(null);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState([3]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [contact, setContact] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCurrentLocation = async () => {
    setIsGettingLocation(true);
    try {
      const userLocation = await geolocationService.getCurrentLocation();
      setLocation(userLocation);
    } catch (error) {
      console.error('Location error:', error);
      alert('Unable to get location. Please enable location services.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length + photos.length > 5) {
      alert('Maximum 5 photos allowed');
      return;
    }
    setPhotos(prev => [...prev, ...files]);
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const getSeverityLabel = (value: number) => {
    switch (value) {
      case 1: return 'Minor - Shallow water on roads';
      case 2: return 'Moderate - Water entering ground floors';
      case 3: return 'Significant - Traffic disruption, knee-deep water';
      case 4: return 'Severe - Evacuation needed, chest-deep water';
      case 5: return 'Critical - Life-threatening, complete submersion';
      default: return 'Moderate';
    }
  };

  const getSeverityColor = (value: number) => {
    switch (value) {
      case 1: return 'text-green-600 bg-green-50 border-green-200';
      case 2: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 3: return 'text-orange-600 bg-orange-50 border-orange-200';
      case 4: return 'text-red-600 bg-red-50 border-red-200';
      case 5: return 'text-red-800 bg-red-100 border-red-300';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const handleSubmit = async () => {
    if (!location) {
      alert('Please get your current location first');
      return;
    }
    if (!description.trim()) {
      alert('Please provide a description of the flood situation');
      return;
    }

    setIsSubmitting(true);
    try {
      const report: FloodReport = {
        id: Date.now().toString(),
        location,
        description: description.trim(),
        severity: severity[0],
        photos,
        reporterContact: contact.trim() || undefined,
        timestamp: new Date().toISOString(),
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onSubmit?.(report);
      setSubmitted(true);
      
      // Auto-close after 3 seconds
      setTimeout(() => {
        onClose?.();
      }, 3000);
    } catch (error) {
      console.error('Submission error:', error);
      alert('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto p-6">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-green-800 mb-2">Report Submitted!</h2>
            <p className="text-green-700 mb-4">
              Thank you for reporting. Your information helps emergency services respond faster.
            </p>
            <p className="text-sm text-green-600">
              Report ID: FLR-{Date.now().toString().slice(-8)}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            <Camera className="w-6 h-6" />
            Report Flooding
          </h1>
          <p className="text-gray-600">Help emergency services by reporting flood conditions in your area</p>
        </div>
        {onClose && (
          <Button onClick={onClose} variant="ghost" size="sm">
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Location Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          {location ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium">Location captured</span>
              </div>
              <div className="text-sm text-gray-600">
                {location.city && location.state ? 
                  `${location.city}, ${location.state}` : 
                  `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                }
              </div>
              <Button onClick={getCurrentLocation} variant="outline" size="sm">
                Update Location
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-gray-600">We need your current location to process the flood report</p>
              <Button 
                onClick={getCurrentLocation} 
                disabled={isGettingLocation}
                className="w-full"
              >
                {isGettingLocation ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Getting Location...
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 mr-2" />
                    Get Current Location
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Severity Level */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Flood Severity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Severity Level: {severity[0]}</span>
              <Badge className={`${getSeverityColor(severity[0])} border`}>
                Level {severity[0]}
              </Badge>
            </div>
            <Slider
              value={severity}
              onValueChange={setSeverity}
              max={5}
              min={1}
              step={1}
              className="w-full"
            />
          </div>
          <div className={`p-3 rounded-lg border ${getSeverityColor(severity[0])}`}>
            <p className="text-sm font-medium">{getSeverityLabel(severity[0])}</p>
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describe the flood situation... (e.g., 'Water level rising rapidly on Main Street, vehicles unable to pass, basement flooding in nearby buildings')"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-2">
            {description.length}/500 characters
          </p>
        </CardContent>
      </Card>

      {/* Photo Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-600" />
            Photos (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {photos.map((photo, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(photo)}
                  alt={`Flood photo ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg border"
                />
                <Button
                  onClick={() => removePhoto(index)}
                  size="sm"
                  variant="destructive"
                  className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
            {photos.length < 5 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
              >
                <Upload className="w-6 h-6 mb-1" />
                <span className="text-xs">Add Photo</span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoSelect}
            className="hidden"
          />
          <p className="text-xs text-gray-500">
            Add up to 5 photos. Clear photos help emergency responders assess the situation better.
          </p>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information (Optional)</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Your phone number (for follow-up if needed)"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            type="tel"
          />
          <p className="text-xs text-gray-500 mt-2">
            Providing contact info helps authorities reach you for clarification if needed
          </p>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex gap-3">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !location}
          className="flex-1"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Submitting Report...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Submit Flood Report
            </>
          )}
        </Button>
        {onClose && (
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
        )}
      </div>

      {/* Disclaimer */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-700">
              <p className="font-medium mb-1">Important:</p>
              <ul className="space-y-1">
                <li>• This is for reporting flood conditions to help emergency services</li>
                <li>• For immediate life-threatening emergencies, call 112 or 108</li>
                <li>• Your location and photos will be shared with relevant authorities</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FloodReporting;
