import React, { useState, useRef } from 'react';
import {
  Box,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Modal,
  IconButton,
  Typography,
  Button,
  Snackbar,
  Alert,
  CircularProgress,
  Chip,
  Paper,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid 
} from '@mui/material';
import {
  Close,
  Delete,
  Favorite,
  FavoriteBorder,
  CloudUpload,
  Share,
  AddPhotoAlternate,
  Description,
  LocationOn,
  CalendarToday,
  Edit
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PhotoGallery = ({ tripId, tripTitle }) => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  
  const [open, setOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    file: null,
    title: '',
    location: '',
    description: '',
    preview: null
  });

  // Mock photos data - in real app, fetch from API
  const [photos, setPhotos] = useState([
    {
      id: 1,
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800',
      title: 'Mountain View',
      location: 'Swiss Alps',
      date: '2024-01-15',
      liked: true,
      likes: 24,
      uploadedBy: 'You'
    },
    {
      id: 2,
      url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800',
      title: 'Eiffel Tower',
      location: 'Paris, France',
      date: '2024-02-10',
      liked: false,
      likes: 18,
      uploadedBy: 'Alex'
    },
    {
      id: 3,
      url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800',
      title: 'Beach Sunset',
      location: 'Bali, Indonesia',
      date: '2024-03-05',
      liked: true,
      likes: 32,
      uploadedBy: 'You'
    },
    {
      id: 4,
      url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800',
      title: 'Tokyo Streets',
      location: 'Tokyo, Japan',
      date: '2024-01-20',
      liked: false,
      likes: 15,
      uploadedBy: 'Sarah'
    },
    {
      id: 5,
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800',
      title: 'Mountain Lake',
      location: 'Swiss Alps',
      date: '2024-01-16',
      liked: true,
      likes: 21,
      uploadedBy: 'You'
    },
    {
      id: 6,
      url: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=800',
      title: 'Santorini',
      location: 'Greece',
      date: '2024-02-28',
      liked: false,
      likes: 45,
      uploadedBy: 'Mike'
    }
  ]);

  const handleOpen = (photo) => {
    setSelectedImage(photo);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedImage(null);
  };

  const handleLike = (photoId) => {
    setPhotos(photos.map(p => 
      p.id === photoId 
        ? { 
            ...p, 
            liked: !p.liked, 
            likes: p.liked ? p.likes - 1 : p.likes + 1 
          } 
        : p
    ));
    
    const photo = photos.find(p => p.id === photoId);
    toast.success(photo?.liked ? 'Removed from favorites' : 'Added to favorites');
  };

  const handleDelete = (photoId) => {
    if (window.confirm('Are you sure you want to delete this photo?')) {
      setPhotos(photos.filter(p => p.id !== photoId));
      setSnackbar({
        open: true,
        message: 'Photo deleted successfully',
        severity: 'success'
      });
    }
  };

  // File upload handlers
  const handleUploadClick = () => {
    setUploadDialogOpen(true);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/')) {
        setSnackbar({
          open: true,
          message: 'Please select an image file',
          severity: 'error'
        });
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setSnackbar({
          open: true,
          message: 'File size should be less than 5MB',
          severity: 'error'
        });
        return;
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      
      setUploadForm({
        ...uploadForm,
        file: file,
        preview: previewUrl,
        title: file.name.split('.')[0] // Default title from filename
      });
    }
  };

  const handleUploadSubmit = () => {
    if (!uploadForm.file) {
      setSnackbar({
        open: true,
        message: 'Please select a file',
        severity: 'error'
      });
      return;
    }

    setLoading(true);

    // Simulate upload to server
    setTimeout(() => {
      // Create new photo object
      const newPhoto = {
        id: photos.length + 1,
        url: uploadForm.preview,
        title: uploadForm.title || 'Untitled',
        location: uploadForm.location || tripTitle || 'Unknown location',
        date: new Date().toISOString().split('T')[0],
        liked: false,
        likes: 0,
        uploadedBy: 'You',
        description: uploadForm.description
      };

      // Add to photos array
      setPhotos([newPhoto, ...photos]);

      // Reset form
      setUploadForm({
        file: null,
        title: '',
        location: '',
        description: '',
        preview: null
      });

      setUploadDialogOpen(false);
      setLoading(false);

      setSnackbar({
        open: true,
        message: 'Photo uploaded successfully!',
        severity: 'success'
      });
    }, 1500);
  };

  const handleUploadCancel = () => {
    // Clean up preview URL
    if (uploadForm.preview) {
      URL.revokeObjectURL(uploadForm.preview);
    }
    
    setUploadForm({
      file: null,
      title: '',
      location: '',
      description: '',
      preview: null
    });
    
    setUploadDialogOpen(false);
  };

  const handleShare = (photo) => {
    navigator.clipboard.writeText(photo.url);
    toast.success('Photo link copied to clipboard');
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Trip Photos
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {photos.length} photos • Share your memories
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={20} /> : <CloudUpload />}
          onClick={handleUploadClick}
          disabled={loading}
          sx={{
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
            }
          }}
        >
          {loading ? 'Uploading...' : 'Upload Photos'}
        </Button>
      </Box>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={handleFileSelect}
      />

      {/* Photo Grid */}
      {photos.length === 0 ? (
        <Paper 
          sx={{ 
            p: 6, 
            textAlign: 'center',
            bgcolor: 'action.hover',
            borderRadius: 4
          }}
        >
          <AddPhotoAlternate sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No photos yet
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Be the first to upload photos from this trip!
          </Typography>
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={handleUploadClick}
          >
            Upload First Photo
          </Button>
        </Paper>
      ) : (
        <ImageList 
          sx={{ 
            width: '100%', 
            height: 'auto',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr) !important',
              sm: 'repeat(3, 1fr) !important',
              md: 'repeat(4, 1fr) !important'
            }
          }} 
          gap={8}
        >
          {photos.map((photo) => (
            <ImageListItem 
              key={photo.id} 
              sx={{ 
                cursor: 'pointer',
                overflow: 'hidden',
                borderRadius: 2,
                transition: 'transform 0.3s ease-in-out',
                '&:hover': {
                  transform: 'scale(1.05)',
                  '& .MuiImageListItemBar-root': {
                    opacity: 1
                  }
                }
              }}
            >
              <img
                src={photo.url}
                alt={photo.title}
                loading="lazy"
                onClick={() => handleOpen(photo)}
                style={{ 
                  height: 200, 
                  objectFit: 'cover',
                  borderRadius: 8
                }}
              />
              
              <ImageListItemBar
                title={photo.title}
                subtitle={
                  <Box>
                    <Typography variant="caption" display="block">
                      {photo.location}
                    </Typography>
                    <Typography variant="caption" display="block">
                      {photo.likes} likes • {photo.uploadedBy}
                    </Typography>
                  </Box>
                }
                position="bottom"
                sx={{
                  opacity: 0,
                  transition: 'opacity 0.3s',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 70%, transparent 100%)'
                }}
                actionIcon={
                  <Box sx={{ display: 'flex', gap: 1, mr: 1 }}>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLike(photo.id);
                      }}
                      sx={{ color: 'white' }}
                    >
                      {photo.liked ? <Favorite color="error" /> : <FavoriteBorder />}
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(photo);
                      }}
                      sx={{ color: 'white' }}
                    >
                      <Share />
                    </IconButton>
                    {photo.uploadedBy === 'You' && (
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(photo.id);
                        }}
                        sx={{ color: 'white' }}
                      >
                        <Delete />
                      </IconButton>
                    )}
                  </Box>
                }
              />
            </ImageListItem>
          ))}
        </ImageList>
      )}

      {/* Upload Dialog */}
      <Dialog 
        open={uploadDialogOpen} 
        onClose={handleUploadCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center">
            <CloudUpload sx={{ mr: 1, color: 'primary.main' }} />
            Upload Photo
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            {/* File selection area */}
            {!uploadForm.preview ? (
              <Paper
                sx={{
                  p: 4,
                  textAlign: 'center',
                  bgcolor: 'action.hover',
                  border: '2px dashed',
                  borderColor: 'primary.main',
                  borderRadius: 2,
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: 'action.selected'
                  }
                }}
                onClick={() => fileInputRef.current.click()}
              >
                <AddPhotoAlternate sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Click to select a photo
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  or drag and drop
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                  Supported: JPG, PNG, GIF (Max 5MB)
                </Typography>
              </Paper>
            ) : (
              <Box>
                {/* Image preview */}
                <Box
                  sx={{
                    position: 'relative',
                    mb: 3,
                    borderRadius: 2,
                    overflow: 'hidden'
                  }}
                >
                  <img
                    src={uploadForm.preview}
                    alt="Preview"
                    style={{
                      width: '100%',
                      maxHeight: 300,
                      objectFit: 'cover'
                    }}
                  />
                  <IconButton
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(0,0,0,0.5)',
                      color: 'white',
                      '&:hover': {
                        bgcolor: 'rgba(0,0,0,0.7)'
                      }
                    }}
                    onClick={() => {
                      URL.revokeObjectURL(uploadForm.preview);
                      setUploadForm({
                        ...uploadForm,
                        file: null,
                        preview: null
                      });
                      fileInputRef.current.value = '';
                    }}
                  >
                    <Close />
                  </IconButton>
                </Box>

                {/* Photo details form */}
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Photo Title"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                      placeholder="e.g., Beautiful sunset"
                      InputProps={{
                        startAdornment: <Edit sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Location"
                      value={uploadForm.location}
                      onChange={(e) => setUploadForm({...uploadForm, location: e.target.value})}
                      placeholder={tripTitle || "e.g., Beach, Restaurant"}
                      InputProps={{
                        startAdornment: <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Description"
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                      multiline
                      rows={2}
                      placeholder="Add a description..."
                      InputProps={{
                        startAdornment: <Description sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleUploadCancel}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUploadSubmit}
            disabled={!uploadForm.file || loading}
            startIcon={loading ? <CircularProgress size={20} /> : <CloudUpload />}
          >
            {loading ? 'Uploading...' : 'Upload Photo'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Lightbox Modal */}
      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 2,
            maxWidth: '90vw',
            maxHeight: '90vh',
            outline: 'none',
            borderRadius: 2
          }}
        >
          <IconButton
            onClick={handleClose}
            sx={{ 
              position: 'absolute', 
              top: 8, 
              right: 8,
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              '&:hover': {
                bgcolor: 'rgba(0,0,0,0.7)'
              },
              zIndex: 1
            }}
          >
            <Close />
          </IconButton>
          
          {selectedImage && (
            <>
              <img
                src={selectedImage.url}
                alt={selectedImage.title}
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '70vh',
                  borderRadius: 8
                }}
              />
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="h6">{selectedImage.title}</Typography>
                <Box display="flex" justifyContent="center" gap={2} mt={1}>
                  <Chip
                    icon={<LocationOn />}
                    label={selectedImage.location}
                    size="small"
                  />
                  <Chip
                    icon={<CalendarToday />}
                    label={selectedImage.date}
                    size="small"
                  />
                </Box>
                {selectedImage.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    {selectedImage.description}
                  </Typography>
                )}
                <Box display="flex" justifyContent="center" gap={2} mt={2}>
                  <Button
                    startIcon={selectedImage.liked ? <Favorite /> : <FavoriteBorder />}
                    onClick={() => handleLike(selectedImage.id)}
                    color={selectedImage.liked ? 'error' : 'primary'}
                    variant="outlined"
                  >
                    {selectedImage.likes} Likes
                  </Button>
                  <Button
                    startIcon={<Share />}
                    onClick={() => handleShare(selectedImage)}
                    variant="outlined"
                  >
                    Share
                  </Button>
                  {selectedImage.uploadedBy === 'You' && (
                    <Button
                      startIcon={<Delete />}
                      color="error"
                      variant="outlined"
                      onClick={() => {
                        handleDelete(selectedImage.id);
                        handleClose();
                      }}
                    >
                      Delete
                    </Button>
                  )}
                </Box>
              </Box>
            </>
          )}
        </Box>
      </Modal>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({...snackbar, open: false})}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar({...snackbar, open: false})} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PhotoGallery;