import React from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "@/routes/routeConfig";
import { useGetMeQuery } from "@/features/auth/api/authApi";
import { useAppDispatch } from "./store";
import { setLoading } from "@/features/auth/slice/authSlice";

export const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading, isFetching } = useGetMeQuery(undefined, {
    // Session resolution on mount
  });

  React.useEffect(() => {
    if (!isLoading && !isFetching) {
      dispatch(setLoading(false));
    }
  }, [isLoading, isFetching, dispatch]);

  return <RouterProvider router={router} />;
};

export default App;
