import { createContext, useContext } from 'react';
export const Artwork = createContext({ paused: false, toggle: () => {} });
export const useArtwork = () => useContext(Artwork);
