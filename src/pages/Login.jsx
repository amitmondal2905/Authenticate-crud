import {
  Avatar,
  Button,
  Grid,
  Link,
  Paper,
  Typography,
  CircularProgress,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { styled } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";
import { toast } from "sonner";
import Dynamicinput from "../components/Dynamicinput"; // <-- Import Dynamicinput
import Api from "../api/Api";
import { Endpoint } from "../api/Endpoint";
import Cookies from "js-cookie";

const paperStyle = {
  padding: 32,
  height: "100%",
  width: 340,
  margin: "32px auto",
};
const avatarStyle = {
  backgroundColor: "#1976d2",
  marginBottom: 16,
};
const btnStyle = {
  margin: "16px 0",
};

const StyledPaper = styled(Paper)(({ theme }) => ({
  ...paperStyle,
  [theme.breakpoints.down("sm")]: {
    width: "100%",
    padding: 16,
  },
}));

const schema = yup.object({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required")
    .test("ends-with-com", "Email must end with .com", (value) =>
      value?.toLowerCase().endsWith(".com")
    ),
  password: yup.string().required("Password is required"),
});

const Login = () => {
  const navigate = useNavigate();
  // const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(false);

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    console.log("data", data);
    try {
      setLoading(true);

      const response = await Api.post(Endpoint?.Auth?.login, data);
      console.log(response);

      if (response?.data?.status === 200) {
        Cookies.set("token", response?.data?.token, {
          expires: 1,
          sameSite: "strict",
        });
        setTimeout(() => {
          toast.success(response?.data?.message);
          navigate("/dashboard/product-list");
        }, 1000);
        reset();
      } else {
        toast.error(response?.data?.message);
        setLoading(true);
        setTimeout(() => {
          reset();
          setLoading(false);
        }, 1000);
      }
    } catch (e) {
      setLoading(false);
      toast(e.message || "Signup failed");
    }
  };

  const buttonDisabled = loading;

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
    >
      <StyledPaper elevation={6}>
        <Grid container direction="column" alignItems="center">
          <Avatar style={avatarStyle}>
            <LockOutlinedIcon />
          </Avatar>
          <Typography variant="h5" component="h2" gutterBottom>
            Sign In
          </Typography>
        </Grid>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Dynamicinput
            name="email"
            label="Email"
            type="email"
            placeholder="Enter email"
            control={control}
            errors={errors}
            disabled={loading}
          />
          <Dynamicinput
            name="password"
            label="Password"
            type="password"
            placeholder="Enter password"
            control={control}
            errors={errors}
            disabled={loading}
          />

          <Button
            type="submit"
            color="primary"
            variant="contained"
            style={btnStyle}
            fullWidth
            disabled={buttonDisabled}
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>
          <Typography sx={{ mt: 2 }}>
            <Link
              onClick={() => navigate("/forgot-password")}
              style={{ cursor: "pointer" }}
            >
              Forgot password?
            </Link>
          </Typography>
          <Typography sx={{ mt: 1 }}>
            Don&apos;t have an account?{" "}
            <Link
              onClick={() => navigate("/sign-up")}
              style={{ cursor: "pointer" }}
            >
              Sign Up
            </Link>
          </Typography>
        </form>
      </StyledPaper>

      {loading && (
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          sx={{
            position: "fixed",
            inset: 0,
            bgcolor: "rgba(0,0,0,0.25)",
            zIndex: (theme) => theme.zIndex.modal + 1,
          }}
        >
          <CircularProgress size={56} />
        </Grid>
      )}
    </Grid>
  );
};

export default Login;
