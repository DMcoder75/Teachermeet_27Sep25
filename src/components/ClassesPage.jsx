import React, { useState, useEffect } from 'react';
import { useUserProfile } from '../contexts/UserProfileContext';
import AppHeader from './AppHeader';
import UserProfileSidebar from './UserProfileSidebar';
import { 
  Clock, 
  Users, 
  Calendar, 
  Star, 
  Crown, 
  BookOpen, 
  ChevronRight,
  Play,
  User,
  MapPin,
  ExternalLink,
  Search,
  Home,
  Briefcase,
  MessageCircle,
  MessageSquare
} from 'lucide-react';

function ClassesPage({ user, onLogout, onNavigateToProfile, onNavigateToMessaging, onNavigateToHome, onNavigateToConnects, onNavigateToOpenings, onNavigateToClasses }) {
  const { getUserAvatar, getUserInitials } = useUserProfile();
  const [activeSection, setActiveSection] = useState('ongoing');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  // Mock data for classes
  const ongoingClasses = [
    {
      id: 1,
      name: "Advanced Mathematics for High School",
      conductor: "Dr. Sarah Johnson",
      students: 24,
      startTime: "2:30 PM",
      subject: "Mathematics",
      isLive: true
    },
    {
      id: 2,
      name: "Creative Writing Workshop",
      conductor: "Prof. Michael Chen",
      students: 18,
      startTime: "3:00 PM",
      subject: "English",
      isLive: true
    },
    {
      id: 3,
      name: "Physics Lab Session",
      conductor: "Dr. Emily Rodriguez",
      students: 15,
      startTime: "4:15 PM",
      subject: "Physics",
      isLive: true
    }
  ];

  const scheduledClasses = [
    {
      id: 4,
      name: "Introduction to Psychology",
      tutor: "Dr. James Wilson",
      day: "Monday",
      time: "10:00 AM - 11:30 AM",
      students: 32,
      subject: "Psychology"
    },
    {
      id: 5,
      name: "Spanish Conversation Practice",
      tutor: "Maria Garcia",
      day: "Tuesday",
      time: "2:00 PM - 3:00 PM",
      students: 20,
      subject: "Languages"
    },
    {
      id: 6,
      name: "Digital Art Fundamentals",
      tutor: "Alex Thompson",
      day: "Wednesday",
      time: "6:00 PM - 7:30 PM",
      students: 25,
      subject: "Arts"
    },
    {
      id: 7,
      name: "Environmental Science",
      tutor: "Dr. Lisa Park",
      day: "Thursday",
      time: "11:00 AM - 12:30 PM",
      students: 28,
      subject: "Science"
    }
  ];

  const professionalClasses = [
    {
      id: 8,
      name: "Classroom Management Strategies",
      tutor: "Dr. Robert Brown",
      day: "Friday",
      time: "4:00 PM - 5:30 PM",
      students: 45,
      subject: "Professional Development"
    },
    {
      id: 9,
      name: "Educational Technology Integration",
      tutor: "Jennifer Lee",
      day: "Saturday",
      time: "10:00 AM - 12:00 PM",
      students: 38,
      subject: "Technology"
    },
    {
      id: 10,
      name: "Assessment and Evaluation Methods",
      tutor: "Dr. David Kim",
      day: "Sunday",
      time: "2:00 PM - 4:00 PM",
      students: 42,
      subject: "Assessment"
    }
  ];

  const premiumClasses = [
    {
      id: 11,
      name: "Advanced Pedagogy Masterclass",
      tutor: "Prof. Catherine White",
      day: "Monday",
      time: "7:00 PM - 9:00 PM",
      students: 15,
      subject: "Pedagogy",
      isPremium: true
    },
    {
      id: 12,
      name: "Leadership in Education",
      tutor: "Dr. Mark Johnson",
      day: "Wednesday",
      time: "6:00 PM - 8:00 PM",
      students: 12,
      subject: "Leadership",
      isPremium: true
    }
  ];

  const subjects = {
    "Mathematics": [
      { id: 13, name: "Algebra Basics", tutor: "Prof. John Smith", day: "Monday", time: "9:00 AM", students: 30 },
      { id: 14, name: "Calculus Advanced", tutor: "Dr. Anna Lee", day: "Wednesday", time: "11:00 AM", students: 22 }
    ],
    "Science": [
      { id: 15, name: "Biology Lab", tutor: "Dr. Mike Wilson", day: "Tuesday", time: "2:00 PM", students: 25 },
      { id: 16, name: "Chemistry Fundamentals", tutor: "Prof. Sarah Davis", day: "Thursday", time: "10:00 AM", students: 28 }
    ],
    "English": [
      { id: 17, name: "Literature Analysis", tutor: "Prof. Emma Brown", day: "Friday", time: "1:00 PM", students: 35 },
      { id: 18, name: "Grammar Workshop", tutor: "Ms. Lisa Johnson", day: "Monday", time: "3:00 PM", students: 20 }
    ],
    "History": [
      { id: 19, name: "World History", tutor: "Dr. Robert Taylor", day: "Tuesday", time: "11:00 AM", students: 32 },
      { id: 20, name: "Modern History", tutor: "Prof. Helen Clark", day: "Thursday", time: "2:00 PM", students: 27 }
    ],
    "Arts": [
      { id: 21, name: "Digital Design", tutor: "Alex Creative", day: "Wednesday", time: "4:00 PM", students: 18 },
      { id: 22, name: "Traditional Painting", tutor: "Maria Artist", day: "Saturday", time: "10:00 AM", students: 15 }
    ],
    "Languages": [
      { id: 23, name: "French Basics", tutor: "Pierre Dubois", day: "Monday", time: "5:00 PM", students: 24 },
      { id: 24, name: "German Conversation", tutor: "Hans Mueller", day: "Friday", time: "6:00 PM", students: 16 }
    ]
  };

  const getClassData = () => {
    switch (activeSection) {
      case 'ongoing':
        return ongoingClasses;
      case 'scheduled':
        return scheduledClasses;
      case 'professional':
        return professionalClasses;
      case 'premium':
        return premiumClasses;
      case 'subject':
        return selectedSubject ? subjects[selectedSubject] : [];
      default:
        return [];
    }
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'ongoing':
        return 'Ongoing Classes';
      case 'scheduled':
        return 'Scheduled Classes';
      case 'professional':
        return 'Professional Classes';
      case 'premium':
        return 'Premium Classes';
      case 'subject':
        return selectedSubject ? `${selectedSubject} Classes` : 'Topic Based Classes';
      default:
        return 'Classes';
    }
  };

  const handleSectionChange = (section, subject = null) => {
    setActiveSection(section);
    setSelectedSubject(subject);
  };

  const handleApplyToClass = (classItem) => {
    setSelectedClass(classItem);
    setShowApplyModal(true);
  };

  const handleJoinLiveClass = (classItem) => {
    // Simulate joining a live class
    alert(`Joining live class: ${classItem.name}`);
  };

  const handleSubmitApplication = () => {
    // Simulate application submission
    alert(`Application submitted for: ${selectedClass.name}`);
    setShowApplyModal(false);
    setSelectedClass(null);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fff8f0' }}>
      <AppHeader 
        user={user}
        onNavigateToHome={onNavigateToHome}
        onNavigateToConnects={onNavigateToConnects}
        onNavigateToOpenings={onNavigateToOpenings}
        onNavigateToClasses={onNavigateToClasses}
        onNavigateToMessaging={onNavigateToMessaging}
        onNavigateToProfile={onNavigateToProfile}
        currentPage="classes"
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <UserProfileSidebar user={user} />

          {/* Main Content Area */}
          <div className="col-span-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-6">{getSectionTitle()}</h1>
              
              {activeSection === 'ongoing' ? (
                <div className="space-y-4">
                  {ongoingClasses.map((classItem) => (
                    <div key={classItem.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{classItem.name}</h3>
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              <div className="w-2 h-2 bg-red-500 rounded-full mr-1 animate-pulse"></div>
                              LIVE
                            </span>
                          </div>
                          <div className="flex items-center space-x-6 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{classItem.conductor}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>{classItem.students} students</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>Started at {classItem.startTime}</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleJoinLiveClass(classItem)}
                          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Play className="h-4 w-4" />
                          <span>Join Now</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {getClassData().map((classItem) => (
                    <div key={classItem.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{classItem.name}</h3>
                            {classItem.isPremium && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                <Crown className="h-3 w-3 mr-1" />
                                PREMIUM
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-6 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{classItem.tutor}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{classItem.day} {classItem.time}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4" />
                              <span>{classItem.students} registered</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleApplyToClass(classItem)}
                          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>Apply to Join</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="col-span-3 space-y-4">
            {/* Class Categories */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Class Categories</h2>
              <div className="space-y-2">
                <button
                  onClick={() => handleSectionChange('scheduled')}
                  className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                    activeSection === 'scheduled' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5" />
                    <span>Scheduled Classes</span>
                  </div>
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => handleSectionChange('professional')}
                  className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                    activeSection === 'professional' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Star className="h-5 w-5" />
                    <span>Professional Classes</span>
                  </div>
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => handleSectionChange('premium')}
                  className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                    activeSection === 'premium' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Crown className="h-5 w-5" />
                    <span>Premium Classes</span>
                  </div>
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* Topic Based with Dropdown */}
                <div className="border-t pt-2 mt-4">
                  <div className="flex items-center space-x-3 p-3 text-gray-700">
                    <BookOpen className="h-5 w-5" />
                    <span className="font-medium">Topic Based</span>
                  </div>
                  <div className="ml-8 space-y-1">
                    {Object.keys(subjects).map((subject) => (
                      <button
                        key={subject}
                        onClick={() => handleSectionChange('subject', subject)}
                        className={`w-full text-left p-2 rounded-lg transition-colors ${
                          activeSection === 'subject' && selectedSubject === subject 
                            ? 'bg-blue-50 text-blue-700' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Live Classes</span>
                  <span className="font-semibold text-red-600">{ongoingClasses.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Scheduled Today</span>
                  <span className="font-semibold text-blue-600">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Students</span>
                  <span className="font-semibold text-green-600">1,247</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Active Instructors</span>
                  <span className="font-semibold text-purple-600">89</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Apply to Class Modal */}
      {showApplyModal && selectedClass && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Apply to Join Class</h3>
              <button 
                onClick={() => setShowApplyModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-2">{selectedClass.name}</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>Instructor: {selectedClass.tutor}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Schedule: {selectedClass.day} {selectedClass.time}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4" />
                  <span>{selectedClass.students} students registered</span>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Why do you want to join this class?
              </label>
              <textarea 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                placeholder="Tell us about your interest in this class..."
              />
            </div>

            <div className="flex space-x-3">
              <button 
                onClick={() => setShowApplyModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmitApplication}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClassesPage;
