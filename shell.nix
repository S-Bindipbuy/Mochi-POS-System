{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  packages = with pkgs; [
    php
    phpPackages.composer
    bun
    sqlite
  ];

  shellHook = ''
    printf "Mochi POS development environment\n"
    printf "PHP: "
    php --version | head -n 1
    printf "Bun: "
    bun --version
  '';
}
