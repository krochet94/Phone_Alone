import React, { useEffect, useState } from "react";
import { safeRedirect } from "../../lib/redirect";
import { adminLanding, isAdmin } from "../../lib/roles";
import "../../App.css";
import { Link, useNavigate, useLocation } from "react-router";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import Loader from "../layouts/Loader";
import MetaData from "../layouts/MetaData";
import { login, clearErrors } from "../../actions/userActions";
import DemoLogin from "../../features/demo/DemoLogin";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { search } = useLocation();
  const redirect = safeRedirect(search);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { isAuthenticated, error, loading, user } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isAdmin(user) ? adminLanding(redirect) : redirect, { replace: true });
    }
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
  }, [dispatch, error, isAuthenticated, navigate, redirect, user]);

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(login(email, password));
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <MetaData title="Log in" />
          <div className="row wrapper">
            <div className="col-10 col-lg-5">
              <form className="shadow-lg" onSubmit={submitHandler}>
                <h1 className="mb-3">Log in</h1>
                <div className="form-group">
                  <label htmlFor="email_field">Email</label>
                  <input
                    type="email"
                    id="email_field"
                    autoComplete="email"
                    required
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password_field">Password</label>
                  <input
                    type="password"
                    id="password_field"
                    autoComplete="current-password"
                    required
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <Link to="/password/forgot" className="float-end">
                  Forgot Password?
                </Link>

                <button
                  id="login_button"
                  type="submit"
                  className="btn w-100 py-3 mt-3 mb-4"
                >
                  Log in
                </button>

                <p className="text-center mb-0">
                  New here? <Link to="/register">Create an account</Link>
                </p>
              </form>
              <DemoLogin />
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Login;
