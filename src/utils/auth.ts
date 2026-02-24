/**
 *  @FileCreator: StevenGao
 * @Date: 2022/2/11
 */

import Cookies from "js-cookie";

const TokenKey = "01ef8056f2e53c0e";
const Role = "role";
const Academy = "academy";
const AcademyId = "0";
const Permission = "permission";

export function getToken() {
  return Cookies.get(TokenKey);
}

export function setToken(token: string) {
  return Cookies.set(TokenKey, token);
}

export function removeToken() {
  return Cookies.remove(TokenKey);
}

export function getRole() {
  return Cookies.get(Role);
}

export function setRole(role: string) {
  return Cookies.set(Role, role);
}

export function removeRole() {
  return Cookies.remove(Role);
}

export function getAcademy() {
  return Cookies.get(Academy);
}

export function setAcademy(academy: string) {
  return Cookies.set(Academy, academy);
}

export function removeAcademy() {
  return Cookies.remove(Academy);
}

export function getAcademyId() {
  return Cookies.get(AcademyId);
}

export function setAcademyId(academy: string) {
  return Cookies.set(AcademyId, academy);
}

export function removeAcademyId() {
  return Cookies.remove(AcademyId);
}

export function getPermission() {
  return Cookies.get(Permission);
}

export function setPermission(permission: string) {
  return Cookies.set(Permission, permission);
}

export function removePermission() {
  return Cookies.remove(Permission);
}
