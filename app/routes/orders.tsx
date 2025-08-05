import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useActionData, Form } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Button,
  AppProvider as PolarisProvider,
  Text,
} from "@shopify/polaris";
import en from "@shopify/polaris/locales/en.json";
import { useState } from "react";
import db from "../db.server";
import axios from "axios";

