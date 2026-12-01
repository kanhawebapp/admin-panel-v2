"use client";



import { CREATE_LANGUAGE, DELETE_LANGUAGE, GET_LANGUAGES, UPDATE_LANGUAGE, UPDATE_LANGUAGE_STATUS } from "@/app/graphQL/homeGql";
import MasterManager from "../masterPage";
import LanguageDrawer from "./languageDrawer";

export default function Page() {
  return (
    <MasterManager
      title="Languages"
      Drawer={LanguageDrawer}
      GET_ITEMS={GET_LANGUAGES}
      CREATE_ITEM={CREATE_LANGUAGE}
      UPDATE_ITEM={UPDATE_LANGUAGE}
      DELETE_ITEM={DELETE_LANGUAGE}
      UPDATE_STATUS={UPDATE_LANGUAGE_STATUS}
    />
  );
}