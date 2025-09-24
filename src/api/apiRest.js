import axios from 'axios'
import { getEnvVariables } from 'helpers/getEnvVariables';
const {VITE_API,VITE_TOKEN} = getEnvVariables()

const apiRest = axios.create({
    baseURL:VITE_API,
    headers: {
        "x-token": VITE_TOKEN,
      }
})

export default apiRest;