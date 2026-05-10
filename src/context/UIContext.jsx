// import { createContext, useContext, useState } from "react";

// const UIContext = createContext();

// export const UIProvider = ({ children }) => {
//   const [notifVisible, setNotifVisible] = useState(false);

//   const toggleNotifications = () => {
//     setNotifVisible(prev => !prev);
//   };

//   const openNotifications = () => {
//     setNotifVisible(true);
//   };

//   const closeNotifications = () => {
//     setNotifVisible(false);
//   };

//   return (
//     <UIContext.Provider
//       value={{
//         notifVisible,
//         toggleNotifications,
//         openNotifications,
//         closeNotifications,
//       }}
//     >
//       {children}
//     </UIContext.Provider>
//   );
// };

// export const useUI = () => useContext(UIContext);

