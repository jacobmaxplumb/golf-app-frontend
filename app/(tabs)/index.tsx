import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface GolfCourse {
  id: number;
  name: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  par: number;
  rating: number;
  price: number;
  distance?: number; // Calculated distance from user
}

export default function CourseSelectionScreen() {
  const [courses, setCourses] = useState<GolfCourse[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<GolfCourse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    // Only load data if user is authenticated
    if (user) {
      loadCourses();
      getCurrentLocation();
    } else {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    filterCourses();
  }, [searchQuery, courses]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied - skipping location-based features');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
    } catch (error) {
      console.log('Location access failed - continuing without location features:', error);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const loadCourses = async () => {
    try {
      const data = await apiService.getGolfCourses();
      
      // Calculate distances if user location is available
      const coursesWithDistance = data.map((course: GolfCourse) => {
        if (userLocation) {
          const distance = calculateDistance(
            userLocation.coords.latitude,
            userLocation.coords.longitude,
            course.location.latitude,
            course.location.longitude
          );
          return { ...course, distance };
        }
        return course;
      });

      // Sort by distance if available, otherwise by name
      const sortedCourses = coursesWithDistance.sort((a: GolfCourse, b: GolfCourse) => {
        if (a.distance && b.distance) {
          return a.distance - b.distance;
        }
        return a.name.localeCompare(b.name);
      });

      setCourses(sortedCourses);
    } catch (error) {
      Alert.alert('Error', 'Failed to load golf courses');
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    if (!searchQuery.trim()) {
      setFilteredCourses(courses);
      return;
    }

    const filtered = courses.filter(course =>
      course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.location.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredCourses(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCourses();
    setRefreshing(false);
  };

  const handleCourseSelect = (course: GolfCourse) => {
    router.push({
      pathname: '/game',
      params: { courseId: course.id.toString(), courseName: course.name }
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: async () => {
            await logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  const renderCourse = ({ item }: { item: GolfCourse }) => (
    <TouchableOpacity
      style={styles.courseCard}
      onPress={() => handleCourseSelect(item)}
    >
      <LinearGradient
        colors={['#fff', '#f8f9fa']}
        style={styles.courseCardGradient}
      >
        <View style={styles.courseHeader}>
          <Text style={styles.courseName}>{item.name}</Text>
          <View style={styles.courseInfo}>
            <Text style={styles.coursePar}>Par {item.par}</Text>
            <Text style={styles.courseRating}>⭐ {item.rating}</Text>
          </View>
        </View>
        
        <View style={styles.courseDetails}>
          <View style={styles.courseDetailRow}>
            <Ionicons name="location" size={16} color="#666" />
            <Text style={styles.courseAddress}>{item.location.address}</Text>
          </View>
          
          {item.distance && (
            <View style={styles.courseDetailRow}>
              <Ionicons name="walk" size={16} color="#666" />
              <Text style={styles.courseDistance}>
                {item.distance.toFixed(1)} km away
              </Text>
            </View>
          )}
          
          <View style={styles.courseDetailRow}>
            <Ionicons name="cash" size={16} color="#666" />
            <Text style={styles.coursePrice}>
              {item.price === 0 ? 'Private' : `$${item.price}`}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading courses...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Redirecting to login...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e3c72', '#2a5298']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Ionicons name="log-out" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search golf courses..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        {!userLocation && (
          <View style={styles.locationNotice}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.locationNoticeText}>
              Location access disabled - courses sorted alphabetically
            </Text>
          </View>
        )}
      </LinearGradient>

      <FlatList
        data={filteredCourses}
        renderItem={renderCourse}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.coursesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 16,
    color: '#e0e0e0',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  logoutButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginTop: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  coursesList: {
    padding: 20,
  },
  courseCard: {
    marginBottom: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  courseCardGradient: {
    padding: 20,
    borderRadius: 12,
  },
  courseHeader: {
    marginBottom: 15,
  },
  courseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  courseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coursePar: {
    fontSize: 16,
    color: '#1e3c72',
    fontWeight: '600',
  },
  courseRating: {
    fontSize: 16,
    color: '#ff9500',
    fontWeight: '600',
  },
  courseDetails: {
    gap: 8,
  },
  courseDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  courseAddress: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  courseDistance: {
    fontSize: 14,
    color: '#666',
  },
  coursePrice: {
    fontSize: 14,
    color: '#666',
  },
  locationNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
    gap: 6,
  },
  locationNoticeText: {
    fontSize: 12,
    color: '#e0e0e0',
    flex: 1,
  },
});