import axios from "axios";


export const login = async (email, password) => {
const res = await axios.post("/auth/login", { email, password });
localStorage.setItem("token", res.data.token);
return res.data;
};


export const getToken = () => localStorage.getItem("token");