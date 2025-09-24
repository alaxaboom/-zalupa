import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { Box, Button, Typography, CircularProgress, Paper, Avatar } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface ImageData {
  id: number;
  originalName: string;
  filePath: string;
  status: string;
  uploadedAt: string;
  width?: number;
  height?: number;
}

const HomePage: React.FC = () => {
  const { token, logout } = useAuth();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: lastImage, isLoading } = useQuery<ImageData>({
    queryKey: ['lastImage'],
    queryFn: async () => {
      const response = await fetch('http://localhost:3000/images/last', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch last image');
      }
      return response.json();
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://localhost:3000/images/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lastImage'] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadImageMutation.mutate(selectedFile);
      setSelectedFile(null);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h4">Image Uploader</Typography>
        <Button variant="contained" color="error" onClick={logout}>
          Logout
        </Button>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Button
            variant="contained"
            component="label"
            startIcon={<CloudUploadIcon />}
            sx={{ mr: 2 }}
          >
            Select Image
            <input type="file" hidden onChange={handleFileChange} accept="image/*" />
          </Button>
          {selectedFile && (
            <>
              <Typography sx={{ mr: 2 }}>{selectedFile.name}</Typography>
              <Button
                variant="contained"
                color="primary"
                onClick={handleUpload}
                disabled={uploadImageMutation.isPending}
              >
                {uploadImageMutation.isPending ? (
                  <CircularProgress size={24} />
                ) : (
                  'Upload'
                )}
              </Button>
            </>
          )}
        </Box>
      </Paper>

      {isLoading ? (
        <CircularProgress />
      ) : lastImage ? (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Last Uploaded Image
          </Typography>
          <Typography>Status: {lastImage.status}</Typography>
          <Typography>Uploaded At: {new Date(lastImage.uploadedAt).toLocaleString()}</Typography>
          {lastImage.status === 'completed' && (
            <Box sx={{ mt: 2 }}>
              <Avatar
                src={`http://localhost:3000/images/${lastImage.filePath}`}
                variant="square"
                sx={{ width: '100%', height: 'auto', maxWidth: 500 }}
              />
            </Box>
          )}
        </Paper>
      ) : (
        <Typography>No images uploaded yet</Typography>
      )}
    </Box>
  );
};

export default HomePage;