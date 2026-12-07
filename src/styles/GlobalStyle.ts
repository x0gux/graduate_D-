"use client";

import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  :root {
    color-scheme: dark;
  }

  * {
    box-sizing: border-box;
    padding: 0;
    margin: 0;
  }

  html,
  body {
    width: 100%;
    height: 100%;
    min-width: 340px;
    max-width: 100vw;
  }

  body {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #050609;
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 14px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow: clip;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button {
    border: 0;
    padding: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  input,
  textarea {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  input::placeholder,
  textarea::placeholder {
    color: ${({ theme }) => theme.colors.muted2};
  }

  input:focus,
  textarea:focus {
    outline: none;
  }

  img {
    display: block;
    max-width: 100%;
  }

  ul,
  ol {
    list-style: none;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
  }
`;
