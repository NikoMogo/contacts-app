import {
  Alert,
  Card,
  CardContent,
  Chip,
  Typography,
  Box,
  IconButton,
  Button,
} from "@mui/material";
import { Phone, Email, Star, ArrowBack } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

import { API_CONFIG } from "../api/api.config";
import { ROUTES_CONFIG } from "../routes/routes.config";
import { favoritesService, FavoriteContact } from "../services/favorites.service";
import { CONTACT_LIST } from "../features/contact/Contact.model";

const { BASE_URL } = API_CONFIG;

const LIST_COLORS = {
  [CONTACT_LIST.BLACKLIST]: 'black',
  [CONTACT_LIST.FAMILY]: 'blue',
  [CONTACT_LIST.FRIENDS]: 'green',
  [CONTACT_LIST.WORK]: 'orange'
};

export const FavoritesPage = () => {
  const [favorites, setFavorites] = useState<FavoriteContact[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadFavorites = () => {
      const favs = favoritesService.getFavorites();
      setFavorites(favs);
    };
    
    loadFavorites();
  }, []);

  const handleRemoveFavorite = (contactId: string) => {
    favoritesService.removeFavorite(contactId);
    setFavorites(prev => prev.filter(fav => fav.id !== contactId));
  };

  const handleBackToContacts = () => {
    navigate(ROUTES_CONFIG.CONTACTS.LIST);
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 3 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={handleBackToContacts}
        >
          Retour aux contacts
        </Button>
        
        <Typography variant="h4" component="h1">
          Mes Favoris ({favorites.length})
        </Typography>
      </Box>

      {favorites.length === 0 ? (
        <Alert severity="info" sx={{ marginBottom: '20px' }}>
          Vous n'avez pas encore de contacts favoris. 
          <Button 
            variant="text" 
            onClick={handleBackToContacts}
            sx={{ marginLeft: 1 }}
          >
            Parcourir les contacts
          </Button>
        </Alert>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '20px' }}>
          {favorites.map((contact) => (
            <Card
              key={contact.id}
              sx={{ 
                width: {
                  xs: '100%',
                  sm: '50%',
                  md: '33.33%',
                },
                position: 'relative'
              }}
            >
              <CardContent>
                <Box sx={{ position: 'relative' }}>
                  <img
                    crossOrigin='anonymous'
                    src={`${contact.avatar ? `${BASE_URL}/${contact.avatar}` : `https://robohash.org/${contact.email}`}`}
                    alt={contact.name}
                    style={{ width: '100%', borderRadius: '4px' }} />
                  
                  <IconButton
                    onClick={() => handleRemoveFavorite(contact.id)}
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
                    <Star sx={{ color: '#FFD700' }} />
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
            </Card>
          ))}
        </div>
      )}
    </Box>
  );
};
