// import { createContext, useContext, useMemo } from "react";
// // import { TEST_ROLES } from "../mock/testRoles";

// const AuthContext = createContext();

// export const AuthProvider = ({ children, backendUser }) => {

//   /*
//     🔥 ICI TU CHOISIS LE ROLE DE TEST
//     Il suffit de commenter/décommenter
//   */

//   const TEST_ROLE = TEST_ROLES.ADMIN;
//   // const TEST_ROLE = TEST_ROLES.MEDECIN;
//   // const TEST_ROLE = TEST_ROLES.LECTURE_SEULE;

//   const permissions = useMemo(() => {
//     return TEST_ROLE.permissions;
//   }, [TEST_ROLE]);

//   const hasPermission = (perm) => {
//     return permissions.includes(perm);
//   };

//   return (
//     <AuthContext.Provider value={{
//       user: backendUser,
//       role: TEST_ROLE,
//       permissions,
//       hasPermission
//     }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);
