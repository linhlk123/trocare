import axiosClient from "./axiosClient";

export const dashboardApi = {
  getStatistics: (): Promise<any> => {
    return axiosClient.get("/dashboard");
  },
};
