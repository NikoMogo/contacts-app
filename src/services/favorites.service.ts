export interface FavoriteContact {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    list?: string;
    addedAt: number;
}

class FavoritesService {
    private readonly STORAGE_KEY = 'favorite_contacts';

    getFavorites(): FavoriteContact[] {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Erreur lors de la lecture des favoris:', error);
            return [];
        }
    }

    addFavorite(contact: Omit<FavoriteContact, 'addedAt'>): void {
        try {
            const favorites = this.getFavorites();
            const existingIndex = favorites.findIndex(fav => fav.id === contact.id);

            if (existingIndex === -1) {
                const newFavorite: FavoriteContact = {
                    ...contact,
                    addedAt: Date.now()
                };
                favorites.push(newFavorite);
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout du favori:', error);
        }
    }

    removeFavorite(contactId: string): void {
        try {
            const favorites = this.getFavorites();
            const filteredFavorites = favorites.filter(fav => fav.id !== contactId);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredFavorites));
        } catch (error) {
            console.error('Erreur lors de la suppression du favori:', error);
        }
    }

    toggleFavorite(contact: Omit<FavoriteContact, 'addedAt'>): boolean {
        const favorites = this.getFavorites();
        const isFavorite = favorites.some(fav => fav.id === contact.id);

        if (isFavorite) {
            this.removeFavorite(contact.id);
            return false;
        } else {
            this.addFavorite(contact);
            return true;
        }
    }

    isFavorite(contactId: string): boolean {
        const favorites = this.getFavorites();
        return favorites.some(fav => fav.id === contactId);
    }

    getFavoritesCount(): number {
        return this.getFavorites().length;
    }
}

export const favoritesService = new FavoritesService();
