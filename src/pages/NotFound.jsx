
import { Box, Button, Typography } from "@mui/material";
import Lottie from "lottie-react";
import notfoundAnimation from "../json/Notfound.json";
import { useNavigate } from "react-router-dom";


const Notfound = () => {
  const navigate = useNavigate()
  return (
      
  <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="100vh">
    <Box width={300}>
      <Lottie animationData={notfoundAnimation} loop={true} />
    </Box>
    <Typography variant="h4" color="text.secondary" mt={2}>
      404 - Page Not Found
    </Typography>
      <Button onClick={() => navigate("/")}> Home </Button>

  </Box>
  )
}

export default Notfound