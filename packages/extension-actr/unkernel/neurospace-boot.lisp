;;; SBCL's loader walks a file with the compiler. Compiling ACT-R from
;;; inside that walk loses the CL-USER package, so this file reads and
;;; evals load-act-r.lisp itself. It must be loaded on its own, before
;;; neurospace.lisp, because that file waits forever.
(setf sb-ext:*evaluator-mode* :interpret)

(defun ns-plain-load (path)
  (let ((truename (truename path)))
    (with-open-file (in truename)
      (let ((*load-pathname* (pathname in))
            (*load-truename* truename)
            (*package* (find-package :cl-user)))
        (loop for form = (read in nil :eof)
              until (eq form :eof)
              do (eval form))))))

(load "/opt/quicklisp/setup.lisp")
(ql:quickload '(:bordeaux-threads :usocket :cl-json))
;; Debian's hostname is 127.0.1.1. The host connects to the guest's 127.0.0.1,
;; and these defvars are left alone when ACT-R defines them.
(defvar *default-host* "127.0.0.1")
(defvar *allow-external-connections* t)
(ns-plain-load "/opt/actr/actr7.x/load-act-r.lisp")
