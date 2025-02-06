import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './rootReducer';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

const persistConfig = {
    key: 'root',
    storage, //use local storage
    whitelist: ['login', 'theme'] //only persist login and theme
};

const persistedReducer = persistReducer(persistConfig, rootReducer);


const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck:
        {
            ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        }
    }),
});

export const persistor = persistStore(store);

if(sessionStorage.getItem("logout") === "true")
{
    sessionStorage.removeItem("logout");
    persistor.purge();
}

export default store;