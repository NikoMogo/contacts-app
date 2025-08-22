import {
  Alert,
  Card,
  CardContent,
  Chip,
  Typography,
  Pagination,
  Stack,
  Button,
  Divider,
  Backdrop,
  DialogActions,
  DialogContentText,
  DialogContent,
  DialogTitle,
  Dialog,
  TextField,
  Box,
  IconButton,
} from "@mui/material";
import { Phone, Email, Search, Star, StarBorder } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

import { API_CONFIG } from "../../api/api.config";
import { ROUTES_CONFIG } from "../../routes/routes.config";

import { useFetch } from "../../ui/hooks/UseFetch.hook";
import { fetchService } from "../../services/fetch.service";
import { favoritesService } from "../../services/favorites.service";
import { Contact, CONTACT_LIST } from "./Contact.model";
import { useAuth } from "../auth/Auth.context";
import { Loading } from "../../ui/components/Loading";

const { ENDPOINTS: { CONTACTS }, METHODS, BASE_URL } = API_CONFIG;

const LIST_COLORS = {
  [CONTACT_LIST.BLACKLIST]: 'black',
  [CONTACT_LIST.FAMILY]: 'blue',
  [CONTACT_LIST.FRIENDS]: 'green',
  [CONTACT_LIST.WORK]: 'orange'
};

export const ContactsList = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [backdropOpen, setBackdropOpen] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [errorAPI, setErrorAPI] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSearchTime, setLastSearchTime] = useState(0);
  const [isSearchDisabled, setIsSearchDisabled] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const navigate = useNavigate();
  const { token } = useAuth();
  
  const queryParams = searchQuery ? { search: searchQuery } : undefined;
  
  const { data, metadata, loading, error } = useFetch({ 
    url: CONTACTS.LIST, 
    page: currentPage, 
    limit: 10,
    queryParams 
  });

  useEffect(() => {
    const loadFavorites = () => {
      const favoriteIds = favoritesService.getFavorites().map(fav => fav.id);
      setFavorites(new Set(favoriteIds));
    };
    
    loadFavorites();
  }, []);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    event.preventDefault();
    setCurrentPage(value);
  };

  const handleSearch = () => {
    const now = Date.now();
    const timeSinceLastSearch = now - lastSearchTime;
    
    if (timeSinceLastSearch < 2000) {
      console.log('Recherche trop fréquente, attendez encore', Math.ceil((2000 - timeSinceLastSearch) / 1000), 'seconde(s)');
      return;
    }
    
    if (searchTerm.trim() === searchQuery) {
      console.log('Même terme de recherche, pas de nouvelle requête');
      return;
    }
    
    setSearchQuery(searchTerm.trim());
    setCurrentPage(1);
    setLastSearchTime(now);
    
    setIsSearchDisabled(true);
    setTimeout(() => setIsSearchDisabled(false), 2000);
  };

  const handleToggleFavorite = (contact: Contact) => {
    const isFavorite = favoritesService.toggleFavorite({
      id: contact._id,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      avatar: contact.avatar,
      list: contact.list
    });
    
    if (isFavorite) {
      setFavorites(prev => new Set([...prev, contact._id]));
    } else {
      setFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(contact._id);
        return newSet;
      });
    }
  };

  const handleDelete = async () => {
    const { error } = await fetchService(CONTACTS.DELETE(contactToDelete?._id as string), METHODS.DELETE, null, token);
    if (error) setErrorAPI(error);
    setModalOpen(false);
    setContactToDelete(null);
  };

  const contacts = (data as Contact[]) || [];
  const totalPages = metadata?.totalPages || 1;

  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, marginBottom: 2, alignItems: 'center' }}>
        <Button variant="contained" color="primary" onClick={() => navigate(ROUTES_CONFIG.CONTACTS.CREATE)}>
          Add Contact
        </Button>
        
        <Button 
          variant="outlined" 
          onClick={() => navigate(ROUTES_CONFIG.CONTACTS.FAVORITES)}
          startIcon={<Star sx={{ color: '#FFD700' }} />}
        >
          Favoris ({favorites.size})
        </Button>
        
        <Box sx={{ display: 'flex', gap: 1, flexGrow: 1, maxWidth: 400 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Rechercher des contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            startIcon={<Search />}
            disabled={isSearchDisabled || loading}
            sx={{
              minWidth: '120px',
              opacity: isSearchDisabled ? 0.6 : 1
            }}
          >
            {isSearchDisabled ? 'Attendez...' : 'Rechercher'}
          </Button>
        </Box>
      </Box>

      <Divider sx={{ marginBottom: '20px', marginTop: '10px' }} />

      
      {error && (
        <Alert severity="error" sx={{ marginBottom: '20px' }}>
          Erreur lors du chargement: {error}
        </Alert>
      )}
      
      {errorAPI && (
        <Alert severity="error" sx={{ marginBottom: '20px' }}>
          {errorAPI}
        </Alert>
      )}

      
      {loading && !contacts.length && <Loading />}
      
      {contacts.length > 0 ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '20px' }}>
            {contacts.map((contact) => (
              <Card
                key={contact._id}
                sx={{ 
                  width: {
                    xs: '100%',
                    sm: '50%',
                    md: '33.33%',
                  },
                  position: 'relative'
                }}
                data-id={contact._id}
                onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => setBackdropOpen(e.currentTarget.dataset.id as string)}
                onMouseLeave={() => setBackdropOpen('')}
              >
                <CardContent>
                  <Box sx={{ position: 'relative' }}>
                    <img
                      crossOrigin='anonymous'
                      src={`${contact.avatar ? `${BASE_URL}/${contact.avatar}` : `https://robohash.org/${contact.email}`}`}
                      alt={contact.name}
                      style={{ width: '100%', borderRadius: '4px' }} />
                    
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(contact);
                      }}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        zIndex: 10,
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        '&:hover': {
                          backgroundColor: 'rgba(255, 255, 255, 1)',
                        }
                      }}
                    >
                      {favorites.has(contact._id) ? <Star sx={{ color: '#FFD700' }} /> : <StarBorder />}
                    </IconButton>
                  </Box>
                  
                  <Typography variant="h6">{contact.name}</Typography>

                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                    <Email sx={{ fontSize: '1.2rem', marginRight: '5px', color: 'gray' }} />
                    {contact.email}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                    <Phone sx={{ fontSize: '1.2rem', marginRight: '5px', color: 'gray' }} />
                    {contact.phone}
                  </Typography>

                  {contact.list && (
                    <Chip
                      label={contact.list}
                      size="small"
                      sx={{
                      position: 'absolute',
                      top: '25px',
                      left: '25px',
                      fontSize: '0.77rem',
                      marginRight: '5px',
                      color: 'white',
                      backgroundColor: LIST_COLORS[contact.list as keyof typeof LIST_COLORS],
                      borderRadius: '5px'
                    }} />
                  )}
                </CardContent>

                <Backdrop
                  open={backdropOpen === contact._id}
                  sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '10px', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)'
                  }}
                >
                  <Button variant="contained" color="primary" size="small" onClick={() => navigate(ROUTES_CONFIG.CONTACTS.EDIT(contact._id))}>Edit</Button>
                  <Button variant="contained" color="error" size="small" onClick={() => { setContactToDelete(contact); setModalOpen(true); }}>Delete</Button>
                </Backdrop>
              </Card>
            ))}
          </div>

          <Stack spacing={2} sx={{ marginTop: '40px' }}>
            <Pagination 
              count={totalPages} 
              page={currentPage} 
              onChange={handlePageChange}
              color="primary"
              variant="outlined"
              shape="rounded"
            />
          </Stack>
        </>
      ) : (
       
        <Alert severity="info" sx={{ marginBottom: '20px' }}>
          {searchQuery ? `Aucun contact trouvé pour "${searchQuery}"` : 'Aucun contact disponible'}
        </Alert>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Contact deletion"}
        </DialogTitle>

        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            This action will definitely remove the contact.
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setModalOpen(false)}>Cancel</Button>

          <Button onClick={handleDelete} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
