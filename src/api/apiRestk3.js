import axios from 'axios'
import { getEnvVariables } from 'helpers/getEnvVariables';
const {VITE_API_K3,VITE_TOKEN} = getEnvVariables()

const apiRestk3 = axios.create({
    baseURL:VITE_API_K3,
    headers: {
        "x-token": VITE_TOKEN,
      }
})

export default apiRestk3;