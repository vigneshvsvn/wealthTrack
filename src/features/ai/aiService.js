import axiosClient from "../../api/axiosClient";

const getAiEndpoint = () => {
  if (import.meta.env.DEV) {
    return `${window.location.origin}/.netlify/functions/gemini`;
  }

  return "/.netlify/functions/gemini";
};

export const generateFinancialInsight = async ({
  financialData,
  question = "",
}) => {
  const response = await axiosClient.post(
    getAiEndpoint(),
    {
      financialData,
      question,
    },
    {
      timeout: 60000,
      baseURL: window.location.origin,
    }
  );

  return response.data;
};
