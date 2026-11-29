package com.example.ticketreservation.security; 
import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
 
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
@Component
public class JsonAuthenticationEntryPoint implements AuthenticationEntryPoint{
 private final ErrorResponseWriter writer;
 public JsonAuthenticationEntryPoint(ErrorResponseWriter w){
 writer=w;
 }
 
public void commence(
 HttpServletRequest r,
 HttpServletResponse s,
 AuthenticationException e
)
throws IOException,
ServletException{
 writer.write(
 r,s,HttpStatus.UNAUTHORIZED,"Authentication required or token invalid");
 }
}
